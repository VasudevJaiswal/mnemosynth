/**
 * MNEMOSYNTH — MCP Client
 *
 * Spawns `mnemosynth serve` as a child process and communicates
 * over stdio using the JSON-RPC based MCP protocol.
 * Handles lifecycle, reconnection, and typed tool calls.
 */

import * as vscode from 'vscode';
import { ChildProcess, spawn } from 'child_process';
import {
    MemoryNode,
    MemoryStats,
    DreamReport,
    AddMemoryResult,
    Provenance,
} from './types';

/** JSON-RPC request ID counter. */
let requestId = 0;

/** Pending promises keyed by request ID. */
const pending = new Map<
    number,
    { resolve: (value: any) => void; reject: (reason: any) => void }
>();

export class McpClient implements vscode.Disposable {
    private process: ChildProcess | null = null;
    private buffer = '';
    private _onStatusChange = new vscode.EventEmitter<'connected' | 'disconnected' | 'error'>();
    readonly onStatusChange = this._onStatusChange.event;
    private outputChannel: vscode.OutputChannel;
    private initialized = false;

    constructor() {
        this.outputChannel = vscode.window.createOutputChannel('MNEMOSYNTH MCP');
    }

    /** Start the mnemosynth MCP server process. */
    async start(): Promise<void> {
        if (this.process) {
            this.log('Server already running.');
            return;
        }

        const config = vscode.workspace.getConfiguration('mnemosynth');
        const pythonPath = config.get<string>('pythonPath', 'python3');
        const dataDir = config.get<string>('dataDir', '');

        const env: NodeJS.ProcessEnv = { ...process.env };
        if (dataDir) {
            env['MNEMOSYNTH_DATA_DIR'] = dataDir;
        }

        this.log(`Starting MCP server: ${pythonPath} -m mnemosynth.cli.commands serve`);

        this.process = spawn(pythonPath, ['-m', 'mnemosynth.cli.commands', 'serve'], {
            stdio: ['pipe', 'pipe', 'pipe'],
            env,
        });

        this.process.stdout?.on('data', (data: Buffer) => {
            this.handleData(data.toString());
        });

        this.process.stderr?.on('data', (data: Buffer) => {
            this.log(`[stderr] ${data.toString().trim()}`);
        });

        this.process.on('error', (err) => {
            this.log(`Process error: ${err.message}`);
            this._onStatusChange.fire('error');
            vscode.window.showErrorMessage(
                `MNEMOSYNTH: Failed to start server. Is mnemosynth installed? (${err.message})`
            );
        });

        this.process.on('close', (code) => {
            this.log(`Process exited with code ${code}`);
            this.process = null;
            this.initialized = false;
            this._onStatusChange.fire('disconnected');
        });

        // Wait a moment for process to start
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Send MCP initialize
        try {
            await this.initialize();
            this._onStatusChange.fire('connected');
            this.log('MCP server connected successfully.');
        } catch (err: any) {
            this.log(`Failed to initialize: ${err.message}`);
            // Server may not support full MCP init, try direct tool calls
            this.initialized = true;
            this._onStatusChange.fire('connected');
        }
    }

    /** Stop the server process. */
    stop(): void {
        if (this.process) {
            this.process.kill();
            this.process = null;
            this.initialized = false;
            this._onStatusChange.fire('disconnected');
            this.log('Server stopped.');
        }
    }

    /** Whether the server is running. */
    get isConnected(): boolean {
        return this.process !== null && this.initialized;
    }

    // ── MCP Protocol ──────────────────────────────────────────────

    private async initialize(): Promise<void> {
        const result = await this.sendRequest('initialize', {
            protocolVersion: '2024-11-05',
            capabilities: {},
            clientInfo: {
                name: 'mnemosynth-vscode',
                version: '0.1.0',
            },
        });
        this.log(`Server capabilities: ${JSON.stringify(result)}`);
        this.initialized = true;

        // Send initialized notification
        this.sendNotification('notifications/initialized', {});
    }

    // ── Tool Calls ────────────────────────────────────────────────

    async addMemory(content: string, memoryType = 'auto'): Promise<AddMemoryResult> {
        return this.callTool('add_memory', { content, memory_type: memoryType });
    }

    async searchMemory(query: string, limit = 5): Promise<MemoryNode[]> {
        return this.callTool('search_memory', { query, limit });
    }

    async getDigest(query: string, maxTokens = 150): Promise<string> {
        return this.callTool('get_digest', { query, max_tokens: maxTokens });
    }

    async getStats(): Promise<MemoryStats> {
        return this.callTool('get_stats', {});
    }

    async runDream(): Promise<DreamReport> {
        return this.callTool('run_dream', {});
    }

    async forgetMemory(memoryId: string): Promise<{ success: boolean; message?: string }> {
        return this.callTool('forget', { memory_id: memoryId });
    }

    async getProvenance(memoryId: string): Promise<Provenance> {
        return this.callTool('get_provenance', { memory_id: memoryId });
    }

    async getContradictions(): Promise<any[]> {
        return this.callTool('get_contradictions', {});
    }

    // ── Low-Level Transport ───────────────────────────────────────

    private async callTool(toolName: string, args: Record<string, any>): Promise<any> {
        const result = await this.sendRequest('tools/call', {
            name: toolName,
            arguments: args,
        });

        // MCP tool results come in content array
        if (result?.content && Array.isArray(result.content)) {
            const textContent = result.content.find((c: any) => c.type === 'text');
            if (textContent) {
                try {
                    return JSON.parse(textContent.text);
                } catch {
                    return textContent.text;
                }
            }
        }
        return result;
    }

    private sendRequest(method: string, params: any): Promise<any> {
        return new Promise((resolve, reject) => {
            if (!this.process?.stdin) {
                reject(new Error('Server not running'));
                return;
            }

            const id = ++requestId;
            const message = {
                jsonrpc: '2.0',
                id,
                method,
                params,
            };

            const timeout = setTimeout(() => {
                pending.delete(id);
                reject(new Error(`Request timeout: ${method}`));
            }, 30000);

            pending.set(id, {
                resolve: (value) => {
                    clearTimeout(timeout);
                    resolve(value);
                },
                reject: (reason) => {
                    clearTimeout(timeout);
                    reject(reason);
                },
            });

            const serialized = JSON.stringify(message);
            this.process.stdin.write(serialized + '\n');
            this.log(`→ ${method} (id=${id})`);
        });
    }

    private sendNotification(method: string, params: any): void {
        if (!this.process?.stdin) { return; }
        const message = { jsonrpc: '2.0', method, params };
        this.process.stdin.write(JSON.stringify(message) + '\n');
    }

    private handleData(data: string): void {
        this.buffer += data;

        // Try to parse complete JSON messages separated by newlines
        const lines = this.buffer.split('\n');
        this.buffer = lines.pop() || '';

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) { continue; }

            try {
                const msg = JSON.parse(trimmed);

                if ('id' in msg && pending.has(msg.id)) {
                    const p = pending.get(msg.id)!;
                    pending.delete(msg.id);

                    if (msg.error) {
                        this.log(`← ERROR (id=${msg.id}): ${JSON.stringify(msg.error)}`);
                        p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
                    } else {
                        this.log(`← OK (id=${msg.id})`);
                        p.resolve(msg.result);
                    }
                }
            } catch {
                // Not JSON, log it
                this.log(`[raw] ${trimmed}`);
            }
        }
    }

    private log(message: string): void {
        const ts = new Date().toISOString().slice(11, 19);
        this.outputChannel.appendLine(`[${ts}] ${message}`);
    }

    dispose(): void {
        this.stop();
        this._onStatusChange.dispose();
        this.outputChannel.dispose();
    }
}
