/**
 * MNEMOSYNTH — Status Bar
 * 
 * Shows `🧠 42 memories` in the VS Code status bar.
 * Clicking toggles the sidebar. Auto-refreshes periodically.
 */

import * as vscode from 'vscode';

export class StatusBarManager implements vscode.Disposable {
    private statusBarItem: vscode.StatusBarItem;
    private refreshInterval: NodeJS.Timeout | null = null;

    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.statusBarItem.command = 'mnemosynth.showStats';
        this.statusBarItem.tooltip = 'MNEMOSYNTH — Click for stats';
        this.setDisconnected();
    }

    /** Show the status bar item. */
    show(): void {
        const config = vscode.workspace.getConfiguration('mnemosynth');
        if (config.get<boolean>('statusBar', true)) {
            this.statusBarItem.show();
        }
    }

    /** Update the count display. */
    update(count: number): void {
        this.statusBarItem.text = `$(brain) ${count} memories`;
        this.statusBarItem.tooltip = `MNEMOSYNTH — ${count} memories stored\nClick for stats`;
        this.statusBarItem.backgroundColor = undefined;
    }

    /** Show connecting state. */
    setConnecting(): void {
        this.statusBarItem.text = '$(loading~spin) MNEMOSYNTH';
        this.statusBarItem.tooltip = 'Connecting to MCP server...';
    }

    /** Show disconnected state. */
    setDisconnected(): void {
        this.statusBarItem.text = '$(brain) MNEMOSYNTH';
        this.statusBarItem.tooltip = 'MNEMOSYNTH — disconnected';
        this.statusBarItem.backgroundColor = new vscode.ThemeColor(
            'statusBarItem.warningBackground'
        );
    }

    /** Show error state. */
    setError(): void {
        this.statusBarItem.text = '$(error) MNEMOSYNTH';
        this.statusBarItem.tooltip = 'MNEMOSYNTH — connection error';
        this.statusBarItem.backgroundColor = new vscode.ThemeColor(
            'statusBarItem.errorBackground'
        );
    }

    /** Start periodic auto-refresh. */
    startAutoRefresh(callback: () => void, intervalMs = 30000): void {
        this.stopAutoRefresh();
        this.refreshInterval = setInterval(callback, intervalMs);
    }

    /** Stop auto-refresh. */
    stopAutoRefresh(): void {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    dispose(): void {
        this.stopAutoRefresh();
        this.statusBarItem.dispose();
    }
}
