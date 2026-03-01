/**
 * MNEMOSYNTH — Auto Remember
 *
 * Watches editor activity and automatically remembers:
 * - Saved files (as episodic events)
 * - Terminal commands (as procedural knowledge)
 * - Code comments tagged with @memory or @mnemo
 *
 * Each auto-remember event is rate-limited to avoid noise.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';

export class AutoRemember implements vscode.Disposable {
    private disposables: vscode.Disposable[] = [];
    private lastSaveTime = 0;
    private saveCooldownMs = 60000; // 1 minute between auto-saves
    private enabled = false;

    constructor(private client: McpClient) { }

    /** Start watching for events to auto-remember. */
    start(): void {
        const config = vscode.workspace.getConfiguration('mnemosynth');
        this.enabled = config.get<boolean>('autoRemember', false);

        if (!this.enabled) { return; }

        // Watch for file saves
        this.disposables.push(
            vscode.workspace.onDidSaveTextDocument((doc) => {
                this.onFileSaved(doc);
            })
        );

        // Watch for @memory / @mnemo comments
        this.disposables.push(
            vscode.workspace.onDidChangeTextDocument((e) => {
                this.scanForMemoryTags(e.document);
            })
        );
    }

    /** Handle file save — remember as episodic event. */
    private async onFileSaved(doc: vscode.TextDocument): Promise<void> {
        if (!this.client.isConnected || !this.enabled) { return; }

        // Rate limit
        const now = Date.now();
        if (now - this.lastSaveTime < this.saveCooldownMs) { return; }
        this.lastSaveTime = now;

        // Skip certain files
        const ignored = ['.git', 'node_modules', '.env', '.vsix', '__pycache__'];
        if (ignored.some((i) => doc.uri.fsPath.includes(i))) { return; }

        const relativePath = vscode.workspace.asRelativePath(doc.uri);
        const lang = doc.languageId;
        const lines = doc.lineCount;

        try {
            await this.client.addMemory(
                `Edited file "${relativePath}" (${lang}, ${lines} lines)`,
                'episodic'
            );
        } catch {
            // Silently ignore auto-remember failures
        }
    }

    /** Scan document for @memory or @mnemo tags and extract content. */
    private async scanForMemoryTags(doc: vscode.TextDocument): Promise<void> {
        if (!this.client.isConnected || !this.enabled) { return; }

        const text = doc.getText();
        const tagPattern = /@(?:memory|mnemo)\s+(.+)/gi;
        let match;

        while ((match = tagPattern.exec(text)) !== null) {
            const content = match[1].trim();
            if (content.length < 5) { continue; }

            // De-duplicate by content hash
            const key = `tag:${content.slice(0, 50)}`;
            if (this.seenTags.has(key)) { continue; }
            this.seenTags.add(key);

            try {
                await this.client.addMemory(content, 'auto');
                vscode.window.setStatusBarMessage(
                    `$(brain) Remembered: "${content.slice(0, 40)}..."`,
                    3000
                );
            } catch {
                // ignore
            }
        }
    }

    private seenTags = new Set<string>();

    dispose(): void {
        for (const d of this.disposables) { d.dispose(); }
    }
}
