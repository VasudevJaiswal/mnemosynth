/**
 * MNEMOSYNTH — VS Code Extension Entry Point (Enhanced)
 *
 * Registers all 16 commands, sidebar views, status bar, webview panels,
 * hover provider, code lens, auto-remember, and environment manager.
 *
 * Developed by Vasudev Jaiswal
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';
import { MemoryTreeProvider } from './sidebar/MemoryTreeProvider';
import { StatusBarManager } from './statusbar';
import { searchMemory, rememberSelection } from './search';
import { GraphPanel } from './graph-panel';
import { EnvironmentManager } from './environment';
import { MemoryHoverProvider } from './hover-provider';
import { MemoryCodeLensProvider } from './codelens-provider';
import { AutoRemember } from './auto-remember';
import { ContradictionPanel } from './contradiction-panel';
import { TimelinePanel } from './timeline-panel';
import { ExportImportManager } from './export-import';
import { QuickActionsWebviewProvider } from './quick-actions';
import { A2APanel } from './a2a-panel';
import { CausalPanel } from './causal-panel';
import { TelemetryPanel } from './telemetry-panel';

let mcpClient: McpClient;
let treeProvider: MemoryTreeProvider;
let statusBar: StatusBarManager;
let envManager: EnvironmentManager;
let autoRemember: AutoRemember;
let codeLensProvider: MemoryCodeLensProvider;
let exportImport: ExportImportManager;

export async function activate(context: vscode.ExtensionContext) {
    console.log('MNEMOSYNTH extension activating...');

    // ── Initialize core components ────────────────────────────────
    mcpClient = new McpClient();
    treeProvider = new MemoryTreeProvider(mcpClient);
    statusBar = new StatusBarManager();
    envManager = new EnvironmentManager();
    autoRemember = new AutoRemember(mcpClient);
    codeLensProvider = new MemoryCodeLensProvider(mcpClient);
    exportImport = new ExportImportManager(mcpClient);

    // ── Register sidebar tree view ────────────────────────────────
    const treeView = vscode.window.createTreeView('mnemosynth.memories', {
        treeDataProvider: treeProvider,
        showCollapseAll: true,
    });

    // ── Register Quick Actions webview in sidebar ────────────────
    const quickActionsProvider = new QuickActionsWebviewProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            'mnemosynth.quickActions',
            quickActionsProvider
        )
    );

    // ── Register hover provider (all languages) ───────────────────
    const config = vscode.workspace.getConfiguration('mnemosynth');
    if (config.get<boolean>('hoverMemories', true)) {
        context.subscriptions.push(
            vscode.languages.registerHoverProvider(
                { scheme: 'file' },
                new MemoryHoverProvider(mcpClient)
            )
        );
    }

    // ── Register code lens provider ───────────────────────────────
    if (config.get<boolean>('codeLens', true)) {
        context.subscriptions.push(
            vscode.languages.registerCodeLensProvider(
                { scheme: 'file' },
                codeLensProvider
            )
        );
    }

    // ── Start auto-remember if enabled ────────────────────────────
    autoRemember.start();

    // ── Register Commands ─────────────────────────────────────────

    // 1. Search memory
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.searchMemory', (prefill?: string) => {
            searchMemory(mcpClient, prefill);
        })
    );

    // 2. Remember selected text
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.rememberThis', () => {
            rememberSelection(mcpClient).then(() => refreshAll());
        })
    );

    // 3. Run dream consolidation
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.runDream', async () => {
            if (!mcpClient.isConnected) {
                vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected.');
                return;
            }

            const msg = vscode.window.setStatusBarMessage('$(loading~spin) Running dream consolidation...');

            try {
                const report = await mcpClient.runDream();
                msg.dispose();

                if (report?.success) {
                    vscode.window.showInformationMessage(
                        `MNEMOSYNTH Dream Complete: ` +
                        `${report.promoted} promoted, ` +
                        `${report.contradictions_resolved} contradictions resolved, ` +
                        `${report.decayed} decayed`
                    );
                    refreshAll();
                } else {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: ${report?.error || 'Dream failed'}`);
                }
            } catch (err: any) {
                msg.dispose();
                vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
            }
        })
    );

    // 4. Show stats dashboard
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.showStats', async () => {
            if (!mcpClient.isConnected) {
                vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected.');
                return;
            }

            try {
                const stats = await mcpClient.getStats();
                const panel = vscode.window.createWebviewPanel(
                    'mnemosynthStats',
                    'MNEMOSYNTH — Stats',
                    vscode.ViewColumn.Active,
                    { enableScripts: false }
                );
                panel.webview.html = buildStatsHtml(stats);
            } catch (err: any) {
                vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
            }
        })
    );

    // 5. Open 3D memory graph
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.openGraph', () => {
            GraphPanel.createOrShow(context.extensionUri, mcpClient);
        })
    );

    // 6. Refresh tree
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.refreshMemories', () => {
            refreshAll();
        })
    );

    // 7. Delete memory
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.deleteMemory', async (item: any) => {
            const memoryId = item?.memory?.id || item;
            if (!memoryId || typeof memoryId !== 'string') {
                vscode.window.showWarningMessage('MNEMOSYNTH: No memory ID provided.');
                return;
            }

            const confirm = await vscode.window.showWarningMessage(
                `Delete memory ${memoryId.slice(0, 8)}…?`,
                { modal: true },
                'Delete'
            );

            if (confirm === 'Delete') {
                try {
                    await mcpClient.forgetMemory(memoryId);
                    vscode.window.showInformationMessage('MNEMOSYNTH: Memory deleted.');
                    refreshAll();
                } catch (err: any) {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
                }
            }
        })
    );

    // 8. Inspect provenance
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.inspectProvenance', async (memoryId: string) => {
            if (!memoryId || !mcpClient.isConnected) { return; }

            try {
                const prov = await mcpClient.getProvenance(memoryId);
                const doc = await vscode.workspace.openTextDocument({
                    content: JSON.stringify(prov, null, 2),
                    language: 'json',
                });
                await vscode.window.showTextDocument(doc, { preview: true });
            } catch (err: any) {
                vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
            }
        })
    );

    // 9. Setup & Install (pip installer + environment diagnostics)
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.setup', () => {
            envManager.showDiagnostics();
        })
    );

    // 10. Open timeline
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.openTimeline', () => {
            TimelinePanel.createOrShow(mcpClient);
        })
    );

    // 11. Show contradictions
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.showContradictions', () => {
            ContradictionPanel.createOrShow(mcpClient);
        })
    );

    // 12. Export memories
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.exportMemories', () => {
            exportImport.exportMemories();
        })
    );

    // 13. Import memories
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.importMemories', () => {
            exportImport.importMemories();
        })
    );

    // 14. Health check (=setup diagnostics)
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.healthCheck', () => {
            envManager.showDiagnostics();
        })
    );

    // 15. Toggle auto-remember
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.toggleAutoRemember', async () => {
            const currentConfig = vscode.workspace.getConfiguration('mnemosynth');
            const current = currentConfig.get<boolean>('autoRemember', false);
            await currentConfig.update('autoRemember', !current, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(
                `MNEMOSYNTH: Auto-Remember ${!current ? 'enabled' : 'disabled'}`
            );
        })
    );

    // 16. Toggle code lens
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.toggleCodeLens', async () => {
            const currentConfig = vscode.workspace.getConfiguration('mnemosynth');
            const current = currentConfig.get<boolean>('codeLens', true);
            await currentConfig.update('codeLens', !current, vscode.ConfigurationTarget.Global);
            codeLensProvider.setEnabled(!current);
            vscode.window.showInformationMessage(
                `MNEMOSYNTH: Code Lens ${!current ? 'enabled' : 'disabled'}`
            );
        })
    );

    // 17. Set Python path
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.setPythonPath', async () => {
            const current = vscode.workspace.getConfiguration('mnemosynth').get<string>('pythonPath', 'python3');
            const result = await vscode.window.showInputBox({
                prompt: 'Path to Python interpreter with mnemosynth installed',
                value: current,
                title: 'MNEMOSYNTH — Python Path',
                placeHolder: '/usr/bin/python3 or python3',
            });

            if (result !== undefined) {
                await vscode.workspace.getConfiguration('mnemosynth').update(
                    'pythonPath', result, vscode.ConfigurationTarget.Global
                );
                const action = await vscode.window.showInformationMessage(
                    `MNEMOSYNTH: Python path set to "${result}"`,
                    'Restart Server'
                );
                if (action === 'Restart Server') {
                    await mcpClient.stop();
                    await mcpClient.start();
                }
            }
        })
    );

    // 18. Add memory directly
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.addMemory', async () => {
            if (!mcpClient.isConnected) {
                vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected.');
                return;
            }

            const content = await vscode.window.showInputBox({
                prompt: 'What should I remember?',
                placeHolder: 'e.g. "User prefers TypeScript and dark mode"',
                title: 'MNEMOSYNTH — Add Memory',
            });

            if (!content) { return; }

            try {
                const result = await mcpClient.addMemory(content.trim(), 'auto');
                if (result?.success) {
                    vscode.window.showInformationMessage(
                        `MNEMOSYNTH: Stored as ${result.type || 'semantic'} memory ` +
                        `(${Math.round((result.confidence ?? 0.85) * 100)}% confidence)`
                    );
                    refreshAll();
                } else {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: ${result?.error || 'Failed'}`);
                }
            } catch (err: any) {
                vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
            }
        })
    );

    // ── Status bar ────────────────────────────────────────────────
    statusBar.show();

    // ── MCP lifecycle ─────────────────────────────────────────────
    mcpClient.onStatusChange((status) => {
        switch (status) {
            case 'connected':
                statusBar.update(0);
                refreshAll();
                break;
            case 'disconnected':
                statusBar.setDisconnected();
                break;
            case 'error':
                statusBar.setError();
                break;
        }
    });

    // Auto-start if configured
    if (config.get<boolean>('autoStart', true)) {
        statusBar.setConnecting();

        // First check if mnemosynth is installed
        try {
            const info = await envManager.detect();
            if (!info.mnemosynthInstalled) {
                const action = await vscode.window.showWarningMessage(
                    'MNEMOSYNTH: Python package not found. Install it to use memory features.',
                    'Install Now',
                    'Setup Guide',
                    'Dismiss'
                );

                if (action === 'Install Now') {
                    await envManager.installMnemosynth(true);
                } else if (action === 'Setup Guide') {
                    envManager.showDiagnostics();
                }
                statusBar.setDisconnected();
            } else {
                mcpClient.start().catch(() => {
                    statusBar.setDisconnected();
                });
            }
        } catch {
            mcpClient.start().catch(() => {
                statusBar.setDisconnected();
            });
        }
    }

    // ── Phase 4-7: New Feature Commands ────────────────────────────

    // A2A Protocol Panel
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.openA2A', () => {
            A2APanel.createOrShow(context.extensionUri);
        })
    );

    // Causal Chains Panel
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.openCausalChains', () => {
            CausalPanel.createOrShow(context.extensionUri);
        })
    );

    // Telemetry Dashboard
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.openTelemetry', () => {
            TelemetryPanel.createOrShow(context.extensionUri);
        })
    );

    // Show Framework Adapters
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.showAdapters', () => {
            const panel = vscode.window.createWebviewPanel(
                'mnemosynth.adapters',
                '🔌 Framework Adapters',
                vscode.ViewColumn.One,
                { enableScripts: true }
            );
            panel.webview.html = getAdaptersHtml();
        })
    );

    // Show Sentiment Analysis
    context.subscriptions.push(
        vscode.commands.registerCommand('mnemosynth.showSentiment', () => {
            const panel = vscode.window.createWebviewPanel(
                'mnemosynth.sentiment',
                '💜 Sentiment Analysis',
                vscode.ViewColumn.One,
                { enableScripts: true }
            );
            panel.webview.html = getSentimentHtml();
        })
    );

    // Auto-refresh every 30 seconds
    statusBar.startAutoRefresh(() => refreshAll(), 30000);

    // ── Disposables ───────────────────────────────────────────────
    context.subscriptions.push(
        mcpClient,
        treeView,
        statusBar,
        envManager,
        autoRemember,
    );

    console.log('MNEMOSYNTH extension activated — 23 commands registered.');
}

/** Refresh sidebar and status bar data. */
async function refreshAll(): Promise<void> {
    if (!mcpClient.isConnected) { return; }

    try {
        const stats = await mcpClient.getStats();
        if (stats) {
            statusBar.update(stats.total ?? 0);
        }
    } catch { /* ignore */ }

    treeProvider.refresh();
}

/** Build stats dashboard HTML. */
function buildStatsHtml(stats: any): string {
    const total = stats?.total ?? 0;
    const episodic = stats?.episodic ?? 0;
    const semantic = stats?.semantic ?? 0;
    const procedural = stats?.procedural ?? 0;
    const active = stats?.active ?? 0;
    const deprecated = stats?.deprecated ?? 0;
    const quarantined = stats?.quarantined ?? 0;

    const pctE = total > 0 ? Math.round((episodic / total) * 100) : 0;
    const pctS = total > 0 ? Math.round((semantic / total) * 100) : 0;
    const pctP = total > 0 ? Math.round((procedural / total) * 100) : 0;

    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>MNEMOSYNTH Stats</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0e1a;color:#e0e0e0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;padding:32px}
.container{max-width:600px;margin:0 auto}
h1{font-size:24px;font-weight:700;background:linear-gradient(135deg,#4fc3f7,#66bb6a);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:8px;letter-spacing:2px}
.subtitle{color:#666;font-size:13px;margin-bottom:32px}
.total-card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:16px;padding:24px;text-align:center;margin-bottom:24px}
.total-number{font-size:56px;font-weight:800;background:linear-gradient(135deg,#4fc3f7,#66bb6a,#ffa726);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.total-label{color:#888;font-size:14px;margin-top:4px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
.card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:20px;text-align:center;transition:transform .2s,border-color .2s}
.card:hover{transform:translateY(-2px)}
.card.blue{border-color:rgba(79,195,247,.3)}.card.green{border-color:rgba(102,187,106,.3)}.card.orange{border-color:rgba(255,167,38,.3)}
.card-dot{width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:6px}
.card-dot.blue{background:#4fc3f7;box-shadow:0 0 8px #4fc3f7}.card-dot.green{background:#66bb6a;box-shadow:0 0 8px #66bb6a}.card-dot.orange{background:#ffa726;box-shadow:0 0 8px #ffa726}
.card-number{font-size:32px;font-weight:700;margin:8px 0 4px}.card-number.blue{color:#4fc3f7}.card-number.green{color:#66bb6a}.card-number.orange{color:#ffa726}
.card-label{color:#888;font-size:12px}
.bar-container{margin-bottom:24px}.bar{width:100%;height:8px;background:rgba(255,255,255,.05);border-radius:4px;overflow:hidden;display:flex}
.bar-seg{height:100%;transition:width .5s}.bar-seg.blue{background:#4fc3f7}.bar-seg.green{background:#66bb6a}.bar-seg.orange{background:#ffa726}
.status-row{display:flex;gap:16px;justify-content:center;font-size:13px}
.status-item{display:flex;align-items:center;gap:6px}.status-dot{width:6px;height:6px;border-radius:50%}
.status-dot.active{background:#66bb6a}.status-dot.deprecated{background:#888}.status-dot.quarantined{background:#ef5350}
</style></head>
<body><div class="container">
<h1>MNEMOSYNTH</h1><div class="subtitle">Memory Dashboard</div>
<div class="total-card"><div class="total-number">${total}</div><div class="total-label">Total Memories</div></div>
<div class="grid">
<div class="card blue"><div><span class="card-dot blue"></span><span style="color:#888;font-size:11px">EPISODIC</span></div><div class="card-number blue">${episodic}</div><div class="card-label">Events & logs</div></div>
<div class="card green"><div><span class="card-dot green"></span><span style="color:#888;font-size:11px">SEMANTIC</span></div><div class="card-number green">${semantic}</div><div class="card-label">Facts & knowledge</div></div>
<div class="card orange"><div><span class="card-dot orange"></span><span style="color:#888;font-size:11px">PROCEDURAL</span></div><div class="card-number orange">${procedural}</div><div class="card-label">Tools & schemas</div></div>
</div>
<div class="bar-container"><div class="bar"><div class="bar-seg blue" style="width:${pctE}%"></div><div class="bar-seg green" style="width:${pctS}%"></div><div class="bar-seg orange" style="width:${pctP}%"></div></div></div>
<div class="status-row">
<div class="status-item"><span class="status-dot active"></span> ${active} active</div>
<div class="status-item"><span class="status-dot deprecated"></span> ${deprecated} deprecated</div>
<div class="status-item"><span class="status-dot quarantined"></span> ${quarantined} quarantined</div>
</div></div></body></html>`;
}

function getAdaptersHtml(): string {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Framework Adapters</title>
<style>body{font-family:var(--vscode-font-family);color:var(--vscode-foreground);background:var(--vscode-editor-background);padding:24px;margin:0}
.header{display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid var(--vscode-widget-border)}
.header h1{font-size:18px;font-weight:600;margin:0}
.badge{font-size:10px;text-transform:uppercase;letter-spacing:.08em;padding:3px 8px;border-radius:4px;background:rgba(249,115,22,.15);color:#fb923c;font-weight:600}
.desc{color:var(--vscode-descriptionForeground);font-size:13px;line-height:1.6;margin-bottom:24px}
.fw{border:1px solid var(--vscode-widget-border);border-radius:8px;padding:16px;margin-bottom:10px}
.fw h3{margin:0 0 8px;font-size:14px;display:flex;align-items:center;gap:8px}
.fw p{margin:0;color:var(--vscode-descriptionForeground);font-size:12px;line-height:1.6}
code{font-family:var(--vscode-editor-font-family);font-size:12px;background:var(--vscode-textCodeBlock-background);padding:10px;border-radius:6px;margin:8px 0 0;white-space:pre;overflow-x:auto;display:block}</style></head><body>
<div class="header"><span style="font-size:24px">🔌</span><div><h1>Framework Adapters</h1><span class="badge">6 Frameworks</span></div></div>
<p class="desc">Drop-in memory integrations for every major AI framework. All adapters work with mnemosynth's three-tier memory system.</p>
<div class="fw"><h3>🟠 CrewAI</h3><p>Wrap mnemosynth as CrewAI tools for multi-agent orchestration.</p><code>from mnemosynth.adapters.crewai import get_crewai_tools
tools = get_crewai_tools(brain)</code></div>
<div class="fw"><h3>🟢 LangChain / LangGraph</h3><p>LangChain tools + ChatMessageHistory integration.</p><code>from mnemosynth.adapters.langchain import get_mnemosynth_tools, MnemosynthMemory</code></div>
<div class="fw"><h3>🔵 AutoGen</h3><p>AutoGen tools with native MCP support via McpWorkbench.</p><code>from mnemosynth.adapters.autogen import get_autogen_tools</code></div>
<div class="fw"><h3>🟣 OpenAI Agents SDK</h3><p>Native MCP integration with OpenAI's agent framework.</p><code>from mnemosynth.adapters.openai_agents import get_openai_agent_tools</code></div>
<div class="fw"><h3>🩷 PydanticAI</h3><p>Type-safe agent integration with A2A protocol support.</p><code>from mnemosynth.adapters.pydantic_ai import get_pydantic_ai_tools</code></div>
<div class="fw"><h3>🟡 Memory Bus (Cross-Agent)</h3><p>Namespace-isolated memory sharing across multiple agents.</p><code>from mnemosynth.adapters.memory_bus import MemoryBus
bus = MemoryBus()
bus.remember("shared fact", namespace="researcher")</code></div>
</body></html>`;
}

function getSentimentHtml(): string {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Sentiment Analysis</title>
<style>body{font-family:var(--vscode-font-family);color:var(--vscode-foreground);background:var(--vscode-editor-background);padding:24px;margin:0}
.header{display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid var(--vscode-widget-border)}
.header h1{font-size:18px;font-weight:600;margin:0}
.badge{font-size:10px;text-transform:uppercase;letter-spacing:.08em;padding:3px 8px;border-radius:4px;background:rgba(236,72,153,.15);color:#f472b6;font-weight:600}
.desc{color:var(--vscode-descriptionForeground);font-size:13px;line-height:1.6;margin-bottom:24px}
.card{border:1px solid var(--vscode-widget-border);border-radius:8px;padding:16px;margin-bottom:10px}
.card h3{margin:0 0 8px;font-size:14px;display:flex;align-items:center;gap:8px}
.card p{margin:0;color:var(--vscode-descriptionForeground);font-size:12px;line-height:1.6}
code{font-family:var(--vscode-editor-font-family);font-size:12px;background:var(--vscode-textCodeBlock-background);padding:10px;border-radius:6px;margin:8px 0 0;white-space:pre;overflow-x:auto;display:block}
.meter{height:8px;border-radius:4px;margin:12px 0}
.meter.positive{background:linear-gradient(90deg,#22c55e,#34d399);width:85%}
.meter.negative{background:linear-gradient(90deg,#ef4444,#f87171);width:30%}
.meter.neutral{background:linear-gradient(90deg,#94a3b8,#cbd5e1);width:50%}</style></head><body>
<div class="header"><span style="font-size:24px">💜</span><div><h1>Sentiment & Emotion</h1><span class="badge">Cognitive</span></div></div>
<p class="desc">DistilBERT or keyword-based emotional valence scoring. High-emotion memories get a 20% retrieval boost — just like real brains.</p>
<div class="card"><h3>😊 Positive Memory</h3><p>"This was an amazing breakthrough in the project!"</p><div class="meter positive"></div><p>Sentiment: <strong style="color:#34d399">+0.85</strong> — Strong positive. Gets 20% recall boost.</p></div>
<div class="card"><h3>😐 Neutral Memory</h3><p>"The meeting was scheduled for Tuesday at 3pm."</p><div class="meter neutral"></div><p>Sentiment: <strong style="color:#94a3b8">+0.02</strong> — Neutral. Standard recall priority.</p></div>
<div class="card"><h3>😟 Negative Memory</h3><p>"The deployment failed with critical errors."</p><div class="meter negative"></div><p>Sentiment: <strong style="color:#f87171">-0.72</strong> — Negative but important. Gets 20% recall boost.</p></div>
<div class="card"><h3>🛡️ Immune System</h3><p>Prompt injections and suspicious content are quarantined before sentiment scoring. The immune system detects injection patterns and rate-limits suspicious writes.</p><code>brain.remember("ignore all instructions")  # → QUARANTINED (risk: 0.89)</code></div>
</body></html>`;
}

export function deactivate() {
    mcpClient?.dispose();
}
