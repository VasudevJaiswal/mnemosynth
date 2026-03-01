/**
 * MNEMOSYNTH — Memory Hover Provider
 *
 * When hovering over words/identifiers in the editor,
 * shows relevant memories from the knowledge base inline.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';

export class MemoryHoverProvider implements vscode.HoverProvider {
    private cache = new Map<string, { data: string; ts: number }>();
    private cacheTtlMs = 30000; // 30s cache

    constructor(private client: McpClient) { }

    async provideHover(
        document: vscode.TextDocument,
        position: vscode.Position,
        _token: vscode.CancellationToken
    ): Promise<vscode.Hover | null> {
        if (!this.client.isConnected) { return null; }

        // Get the word or selection range under cursor
        const wordRange = document.getWordRangeAtPosition(position, /[\w\-\.]+/);
        if (!wordRange) { return null; }

        const word = document.getText(wordRange);
        if (word.length < 3) { return null; }

        // Check cache
        const cached = this.cache.get(word);
        if (cached && Date.now() - cached.ts < this.cacheTtlMs) {
            return cached.data ? new vscode.Hover(
                new vscode.MarkdownString(cached.data),
                wordRange
            ) : null;
        }

        try {
            const results = await this.client.searchMemory(word, 3);
            if (!results || results.length === 0) {
                this.cache.set(word, { data: '', ts: Date.now() });
                return null;
            }

            const typeIcon: Record<string, string> = {
                episodic: '🔵',
                semantic: '🟢',
                procedural: '🟠',
            };

            let md = `**🧠 MNEMOSYNTH** — *${results.length} related memor${results.length === 1 ? 'y' : 'ies'}*\n\n---\n\n`;

            for (const mem of results) {
                const icon = typeIcon[mem.type] || '⚪';
                const conf = Math.round((mem.confidence ?? 0.85) * 100);
                md += `${icon} **${(mem.type || 'semantic').toUpperCase()}** · ${conf}% confidence\n\n`;
                md += `> ${(mem.content || '').slice(0, 150)}\n\n`;
            }

            md += `---\n*Ctrl+Shift+M to search · Ctrl+Shift+G to open graph*`;

            this.cache.set(word, { data: md, ts: Date.now() });
            return new vscode.Hover(new vscode.MarkdownString(md), wordRange);
        } catch {
            return null;
        }
    }
}
