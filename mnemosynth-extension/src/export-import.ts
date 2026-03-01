/**
 * MNEMOSYNTH — Export / Import Manager
 *
 * Export memories to JSON or Markdown files.
 * Import memories from JSON backup files.
 */

import * as vscode from 'vscode';
import * as fs from 'fs';
import { McpClient } from './mcp-client';
import { MemoryNode } from './types';

export class ExportImportManager {
    constructor(private client: McpClient) { }

    /** Export all memories to a file. */
    async exportMemories(): Promise<void> {
        if (!this.client.isConnected) {
            vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected.');
            return;
        }

        const format = await vscode.window.showQuickPick(
            [
                { label: '$(json) JSON', value: 'json', description: 'Machine-readable, re-importable' },
                { label: '$(markdown) Markdown', value: 'md', description: 'Human-readable report' },
            ],
            { title: 'MNEMOSYNTH — Export Format' }
        );

        if (!format) { return; }

        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file(`mnemosynth-export.${format.value}`),
            filters: format.value === 'json'
                ? { 'JSON': ['json'] }
                : { 'Markdown': ['md'] },
            title: 'Save Memory Export',
        });

        if (!uri) { return; }

        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'MNEMOSYNTH: Exporting memories...',
            },
            async () => {
                try {
                    const memories = await this.client.searchMemory('', 10000);

                    let content: string;
                    if (format.value === 'json') {
                        content = JSON.stringify(memories, null, 2);
                    } else {
                        content = this.toMarkdown(memories || []);
                    }

                    fs.writeFileSync(uri.fsPath, content, 'utf-8');

                    vscode.window.showInformationMessage(
                        `MNEMOSYNTH: Exported ${(memories || []).length} memories to ${uri.fsPath}`,
                        'Open File'
                    ).then((action) => {
                        if (action === 'Open File') {
                            vscode.workspace.openTextDocument(uri).then(vscode.window.showTextDocument);
                        }
                    });
                } catch (err: any) {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: Export failed — ${err.message}`);
                }
            }
        );
    }

    /** Import memories from a JSON file. */
    async importMemories(): Promise<void> {
        if (!this.client.isConnected) {
            vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected.');
            return;
        }

        const uris = await vscode.window.showOpenDialog({
            canSelectFiles: true,
            canSelectMany: false,
            filters: { 'JSON': ['json'] },
            title: 'Select Memory Export File',
        });

        if (!uris || uris.length === 0) { return; }

        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'MNEMOSYNTH: Importing memories...',
                cancellable: false,
            },
            async (progress) => {
                try {
                    const content = fs.readFileSync(uris[0].fsPath, 'utf-8');
                    const memories: MemoryNode[] = JSON.parse(content);

                    if (!Array.isArray(memories)) {
                        throw new Error('Invalid format: expected an array of memories.');
                    }

                    let imported = 0;
                    for (const mem of memories) {
                        progress.report({
                            increment: 100 / memories.length,
                            message: `${imported}/${memories.length}`,
                        });

                        await this.client.addMemory(
                            mem.content,
                            mem.type || 'auto'
                        );
                        imported++;
                    }

                    vscode.window.showInformationMessage(
                        `MNEMOSYNTH: Imported ${imported} memories successfully!`
                    );
                } catch (err: any) {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: Import failed — ${err.message}`);
                }
            }
        );
    }

    private toMarkdown(memories: MemoryNode[]): string {
        const lines = [
            '# MNEMOSYNTH Memory Export',
            `_Exported on ${new Date().toISOString()}_`,
            `_Total: ${memories.length} memories_\n`,
            '---\n',
        ];

        const typeIcons: Record<string, string> = {
            episodic: '🔵',
            semantic: '🟢',
            procedural: '🟠',
        };

        for (const mem of memories) {
            const icon = typeIcons[mem.type] || '⚪';
            const conf = Math.round((mem.confidence ?? 0.85) * 100);
            lines.push(`## ${icon} ${(mem.content || '').slice(0, 80)}`);
            lines.push(`- **Type:** ${mem.type || 'unknown'}`);
            lines.push(`- **Confidence:** ${conf}%`);
            lines.push(`- **Status:** ${mem.status || 'active'}`);
            lines.push(`- **Created:** ${mem.created_at || 'unknown'}`);
            lines.push(`- **ID:** \`${mem.id || ''}\``);
            lines.push('');
        }

        return lines.join('\n');
    }
}
