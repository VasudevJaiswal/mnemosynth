/**
 * MNEMOSYNTH — Search Command
 * 
 * QuickPick-based semantic search across all memory types.
 * Results show type badges, confidence bars, and age.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';
import { MemoryNode, MemoryType } from './types';

const TYPE_EMOJI: Record<MemoryType, string> = {
    episodic: '🔵',
    semantic: '🟢',
    procedural: '🟠',
};

export async function searchMemory(client: McpClient, prefill?: string): Promise<void> {
    if (!client.isConnected) {
        vscode.window.showWarningMessage('MNEMOSYNTH: Server not connected. Starting...');
        await client.start();
        if (!client.isConnected) {
            vscode.window.showErrorMessage('MNEMOSYNTH: Could not connect to server.');
            return;
        }
    }

    const query = await vscode.window.showInputBox({
        prompt: 'Search your AI memory',
        placeHolder: 'e.g. "What language does the user prefer?"',
        title: 'MNEMOSYNTH — Memory Search',
        value: prefill || '',
    });

    if (!query) { return; }

    const statusBarMsg = vscode.window.setStatusBarMessage('$(loading~spin) Searching memories...');

    try {
        const results = await client.searchMemory(query, 10);

        statusBarMsg.dispose();

        if (!results || results.length === 0) {
            vscode.window.showInformationMessage('MNEMOSYNTH: No matching memories found.');
            return;
        }

        const items: vscode.QuickPickItem[] = results.map((mem: MemoryNode) => {
            const type = (mem.type || 'semantic') as MemoryType;
            const emoji = TYPE_EMOJI[type] || '⚪';
            const conf = Math.round((mem.confidence ?? 0.85) * 100);
            const confBar = '█'.repeat(Math.floor(conf / 10)) + '░'.repeat(10 - Math.floor(conf / 10));

            return {
                label: `${emoji} ${(mem.content || '').slice(0, 80)}`,
                description: `${confBar} ${conf}%`,
                detail: `${type.toUpperCase()} · ID: ${(mem.id || '').slice(0, 8)}… · ${mem.created_at || ''}`,
            };
        });

        const selected = await vscode.window.showQuickPick(items, {
            title: `MNEMOSYNTH — ${results.length} Results for "${query}"`,
            placeHolder: 'Select to view details',
            matchOnDescription: true,
            matchOnDetail: true,
        });

        if (selected) {
            // Show full detail in a notification
            const idx = items.indexOf(selected);
            const mem = results[idx];
            vscode.window.showInformationMessage(
                `[${(mem.type || 'semantic').toUpperCase()}] ${mem.content}\n\n` +
                `Confidence: ${Math.round((mem.confidence ?? 0.85) * 100)}% · ` +
                `Status: ${mem.status || 'active'} · ID: ${mem.id}`
            );
        }
    } catch (err: any) {
        statusBarMsg.dispose();
        vscode.window.showErrorMessage(`MNEMOSYNTH: Search failed — ${err.message}`);
    }
}

/**
 * Remember selected text as a new memory.
 */
export async function rememberSelection(client: McpClient): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('MNEMOSYNTH: No active editor.');
        return;
    }

    const selection = editor.document.getText(editor.selection);
    if (!selection.trim()) {
        vscode.window.showWarningMessage('MNEMOSYNTH: Select some text to remember.');
        return;
    }

    if (!client.isConnected) {
        await client.start();
    }

    const typeChoice = await vscode.window.showQuickPick(
        [
            { label: '$(sparkle) Auto-classify', value: 'auto' },
            { label: '$(calendar) Episodic (event/log)', value: 'episodic' },
            { label: '$(symbol-class) Semantic (fact)', value: 'semantic' },
            { label: '$(tools) Procedural (how-to)', value: 'procedural' },
        ],
        { title: 'MNEMOSYNTH — Memory Type', placeHolder: 'How should this memory be classified?' }
    );

    if (!typeChoice) { return; }

    try {
        const result = await client.addMemory(selection.trim(), typeChoice.value);

        if (result?.success) {
            vscode.window.showInformationMessage(
                `MNEMOSYNTH: Stored as ${result.type || 'semantic'} memory ` +
                `(confidence: ${Math.round((result.confidence ?? 0.85) * 100)}%)`
            );
        } else {
            vscode.window.showErrorMessage(`MNEMOSYNTH: ${result?.error || 'Failed to store memory'}`);
        }
    } catch (err: any) {
        vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
    }
}
