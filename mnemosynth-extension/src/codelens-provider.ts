/**
 * MNEMOSYNTH — Code Lens Provider
 *
 * Adds inline "🧠 X related memories" lenses above functions/classes.
 * Clicking opens the search panel pre-filled with the symbol name.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';

export class MemoryCodeLensProvider implements vscode.CodeLensProvider {
    private _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
    readonly onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;
    private enabled = true;

    constructor(private client: McpClient) { }

    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
        this._onDidChangeCodeLenses.fire();
    }

    async provideCodeLenses(
        document: vscode.TextDocument,
        _token: vscode.CancellationToken
    ): Promise<vscode.CodeLens[]> {
        if (!this.enabled || !this.client.isConnected) { return []; }

        const lenses: vscode.CodeLens[] = [];
        const text = document.getText();

        // Match function/class definitions across common languages
        const patterns = [
            /^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)/gm,           // JS/TS
            /^\s*(?:export\s+)?(?:default\s+)?class\s+(\w+)/gm,            // JS/TS
            /^\s*def\s+(\w+)\s*\(/gm,                                        // Python
            /^\s*class\s+(\w+)[\s(:]/gm,                                     // Python
            /^\s*(?:pub\s+)?(?:async\s+)?fn\s+(\w+)/gm,                    // Rust
            /^\s*(?:public|private|protected)?\s*(?:static\s+)?(?:\w+\s+)+(\w+)\s*\(/gm, // Java/C#
        ];

        for (const pattern of patterns) {
            let match;
            while ((match = pattern.exec(text)) !== null) {
                const symbolName = match[1];
                if (!symbolName || symbolName.length < 3) { continue; }

                const position = document.positionAt(match.index);
                const range = new vscode.Range(position, position);

                lenses.push(
                    new vscode.CodeLens(range, {
                        title: `🧠 Search memories for "${symbolName}"`,
                        command: 'mnemosynth.searchMemory',
                        arguments: [symbolName],
                    })
                );
            }
        }

        return lenses;
    }
}
