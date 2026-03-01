/**
 * MNEMOSYNTH — Contradiction Panel
 *
 * Webview that displays detected contradictions in the knowledge base.
 * Allows users to resolve conflicts by choosing which memory to keep.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';
import { Contradiction } from './types';

export class ContradictionPanel {
    private static currentPanel: ContradictionPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    private constructor(
        panel: vscode.WebviewPanel,
        private client: McpClient
    ) {
        this.panel = panel;
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        this.panel.webview.onDidReceiveMessage(
            async (msg) => {
                switch (msg.command) {
                    case 'keepNew':
                        await this.resolveContradiction(msg.oldId, msg.newId, 'new');
                        break;
                    case 'keepOld':
                        await this.resolveContradiction(msg.oldId, msg.newId, 'old');
                        break;
                    case 'refresh':
                        await this.loadContradictions();
                        break;
                }
            },
            null,
            this.disposables
        );
        this.loadContradictions();
    }

    static createOrShow(client: McpClient): void {
        if (ContradictionPanel.currentPanel) {
            ContradictionPanel.currentPanel.panel.reveal();
            ContradictionPanel.currentPanel.loadContradictions();
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'mnemosynthContradictions',
            'MNEMOSYNTH — Contradictions',
            vscode.ViewColumn.Active,
            { enableScripts: true }
        );

        ContradictionPanel.currentPanel = new ContradictionPanel(panel, client);
    }

    private async loadContradictions(): Promise<void> {
        if (!this.client.isConnected) {
            this.panel.webview.html = this.buildHtml([]);
            return;
        }

        try {
            const data = await this.client.getContradictions();
            this.panel.webview.html = this.buildHtml(data || []);
        } catch {
            this.panel.webview.html = this.buildHtml([]);
        }
    }

    private async resolveContradiction(
        oldId: string,
        newId: string,
        keep: 'old' | 'new'
    ): Promise<void> {
        try {
            const toDelete = keep === 'new' ? oldId : newId;
            await this.client.forgetMemory(toDelete);
            vscode.window.showInformationMessage(
                `MNEMOSYNTH: Contradiction resolved — kept the ${keep} memory.`
            );
            await this.loadContradictions();
        } catch (err: any) {
            vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
        }
    }

    private buildHtml(contradictions: any[]): string {
        const hasData = contradictions.length > 0 && !contradictions[0]?.message;

        let cards = '';
        if (hasData) {
            for (const c of contradictions) {
                cards += `
        <div class="conflict-card">
          <div class="conflict-header">
            <span class="conflict-badge ${c.resolved ? 'resolved' : 'active'}">
              ${c.resolved ? 'Resolved' : 'Active Conflict'}
            </span>
          </div>
          <div class="conflict-pair">
            <div class="conflict-item old">
              <div class="conflict-label">OLD</div>
              <div class="conflict-content">${c.old?.content || ''}</div>
              <div class="conflict-meta">Confidence: ${Math.round((c.old?.confidence || 0) * 100)}%</div>
              ${!c.resolved ? `<button class="btn btn-keep" onclick="keep('${c.old?.id}','${c.new?.id}','keepOld')">Keep This</button>` : ''}
            </div>
            <div class="conflict-vs">VS</div>
            <div class="conflict-item new">
              <div class="conflict-label">NEW</div>
              <div class="conflict-content">${c.new?.content || ''}</div>
              <div class="conflict-meta">Confidence: ${Math.round((c.new?.confidence || 0) * 100)}%</div>
              ${!c.resolved ? `<button class="btn btn-keep" onclick="keep('${c.old?.id}','${c.new?.id}','keepNew')">Keep This</button>` : ''}
            </div>
          </div>
        </div>`;
            }
        }

        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contradictions</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0e1a;
      color: #e0e0e0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      padding: 32px;
    }
    .container { max-width: 700px; margin: 0 auto; }
    h1 {
      font-size: 22px;
      font-weight: 700;
      background: linear-gradient(135deg, #ef5350, #ffa726);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 4px;
    }
    .subtitle { color: #666; font-size: 13px; margin-bottom: 24px; }

    .empty-state {
      text-align: center;
      padding: 48px;
      color: #888;
    }
    .empty-icon { font-size: 40px; margin-bottom: 12px; }

    .conflict-card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(239,83,80,0.15);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
    }
    .conflict-header { margin-bottom: 12px; }
    .conflict-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .conflict-badge.active { background: rgba(239,83,80,0.15); color: #ef5350; }
    .conflict-badge.resolved { background: rgba(102,187,106,0.15); color: #66bb6a; }

    .conflict-pair { display: flex; gap: 12px; align-items: stretch; }
    .conflict-item {
      flex: 1;
      padding: 16px;
      border-radius: 8px;
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(255,255,255,0.05);
    }
    .conflict-item.old { border-color: rgba(239,83,80,0.2); }
    .conflict-item.new { border-color: rgba(102,187,106,0.2); }
    .conflict-label { font-size: 10px; font-weight: 700; color: #888; margin-bottom: 8px; letter-spacing: 1px; }
    .conflict-content { font-size: 13px; line-height: 1.5; margin-bottom: 8px; }
    .conflict-meta { font-size: 11px; color: #666; margin-bottom: 8px; }
    .conflict-vs { display: flex; align-items: center; font-weight: 800; color: #444; font-size: 12px; }

    .btn { padding: 6px 14px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); color: #e0e0e0; font-size: 12px; cursor: pointer; }
    .btn:hover { background: rgba(255,255,255,0.1); }
  </style>
</head>
<body>
  <div class="container">
    <h1>Contradiction Detector</h1>
    <div class="subtitle">Review and resolve conflicting memories</div>
    ${hasData ? cards : `
      <div class="empty-state">
        <div class="empty-icon">✓</div>
        <div>No contradictions detected</div>
        <div style="font-size:12px;margin-top:8px">
          Your knowledge base is consistent. Contradictions will appear here when conflicting facts are stored.
        </div>
      </div>
    `}
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    function keep(oldId, newId, cmd) { vscode.postMessage({ command: cmd, oldId, newId }); }
  </script>
</body>
</html>`;
    }

    dispose(): void {
        ContradictionPanel.currentPanel = undefined;
        this.panel.dispose();
        for (const d of this.disposables) { d.dispose(); }
    }
}
