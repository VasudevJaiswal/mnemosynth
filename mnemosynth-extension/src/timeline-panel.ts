/**
 * MNEMOSYNTH — Memory Timeline
 *
 * Chronological timeline webview showing memories ordered by creation date.
 * Supports filtering by type and date range with a beautiful timeline UI.
 */

import * as vscode from 'vscode';
import { McpClient } from './mcp-client';
import { MemoryNode, MemoryType } from './types';

export class TimelinePanel {
    private static currentPanel: TimelinePanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    private constructor(
        panel: vscode.WebviewPanel,
        private client: McpClient
    ) {
        this.panel = panel;
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
        this.loadTimeline();
    }

    static createOrShow(client: McpClient): void {
        if (TimelinePanel.currentPanel) {
            TimelinePanel.currentPanel.panel.reveal();
            TimelinePanel.currentPanel.loadTimeline();
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'mnemosynthTimeline',
            'MNEMOSYNTH — Timeline',
            vscode.ViewColumn.Active,
            { enableScripts: true }
        );

        TimelinePanel.currentPanel = new TimelinePanel(panel, client);
    }

    private async loadTimeline(): Promise<void> {
        if (!this.client.isConnected) {
            this.panel.webview.html = this.buildHtml([]);
            return;
        }

        try {
            const memories = await this.client.searchMemory('', 100);
            // Sort by created_at descending
            const sorted = (memories || []).sort((a, b) => {
                return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
            this.panel.webview.html = this.buildHtml(sorted);
        } catch {
            this.panel.webview.html = this.buildHtml([]);
        }
    }

    private buildHtml(memories: MemoryNode[]): string {
        const typeColors: Record<string, string> = {
            episodic: '#4fc3f7',
            semantic: '#66bb6a',
            procedural: '#ffa726',
        };

        const typeLabels: Record<string, string> = {
            episodic: 'EPIS',
            semantic: 'SEMA',
            procedural: 'PROC',
        };

        // Group by date
        const grouped = new Map<string, MemoryNode[]>();
        for (const m of memories) {
            const date = (m.created_at || '').slice(0, 10) || 'Unknown';
            if (!grouped.has(date)) { grouped.set(date, []); }
            grouped.get(date)!.push(m);
        }

        let timelineHtml = '';
        for (const [date, mems] of grouped) {
            timelineHtml += `<div class="timeline-date">${date}</div>`;
            for (const m of mems) {
                const type = m.type || 'semantic';
                const color = typeColors[type] || '#999';
                const label = typeLabels[type] || 'MEM';
                const conf = Math.round((m.confidence ?? 0.85) * 100);
                const time = (m.created_at || '').slice(11, 16) || '';

                timelineHtml += `
          <div class="timeline-item">
            <div class="timeline-dot" style="background:${color};box-shadow:0 0 8px ${color}"></div>
            <div class="timeline-card">
              <div class="timeline-card-header">
                <span class="type-badge" style="color:${color};background:${color}20">${label}</span>
                <span class="timeline-time">${time}</span>
              </div>
              <div class="timeline-content">${(m.content || '').slice(0, 200)}</div>
              <div class="timeline-meta">
                <span>Confidence: ${conf}%</span>
                <span>Status: ${m.status || 'active'}</span>
                <span>ID: ${(m.id || '').slice(0, 8)}…</span>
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
  <title>Memory Timeline</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0e1a;
      color: #e0e0e0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      padding: 32px;
    }
    .container { max-width: 600px; margin: 0 auto; }

    h1 {
      font-size: 22px;
      font-weight: 700;
      background: linear-gradient(135deg, #4fc3f7, #ffa726);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 4px;
    }
    .subtitle { color: #666; font-size: 13px; margin-bottom: 28px; }

    .timeline-date {
      font-size: 11px;
      font-weight: 700;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin: 24px 0 12px 28px;
      padding-bottom: 6px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }

    .timeline-item {
      display: flex;
      gap: 16px;
      padding: 0 0 0 8px;
      position: relative;
      margin-bottom: 2px;
    }
    .timeline-item::before {
      content: '';
      position: absolute;
      left: 14px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(255,255,255,0.04);
    }

    .timeline-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 16px;
      z-index: 1;
    }

    .timeline-card {
      flex: 1;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.05);
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 8px;
      transition: border-color 0.2s, transform 0.2s;
    }
    .timeline-card:hover {
      border-color: rgba(255,255,255,0.12);
      transform: translateX(2px);
    }

    .timeline-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .type-badge {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 6px;
      letter-spacing: 0.5px;
    }

    .timeline-time { font-size: 11px; color: #666; }

    .timeline-content {
      font-size: 13px;
      line-height: 1.5;
      margin-bottom: 8px;
    }

    .timeline-meta {
      display: flex;
      gap: 12px;
      font-size: 11px;
      color: #666;
    }

    .empty-state {
      text-align: center;
      padding: 48px;
      color: #888;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Memory Timeline</h1>
    <div class="subtitle">${memories.length} memories · Newest first</div>
    ${memories.length > 0 ? timelineHtml : `
      <div class="empty-state">
        <div style="font-size:40px;margin-bottom:12px">📅</div>
        <div>No memories yet</div>
        <div style="font-size:12px;margin-top:8px">Memories will appear here chronologically as they are created.</div>
      </div>
    `}
  </div>
</body>
</html>`;
    }

    dispose(): void {
        TimelinePanel.currentPanel = undefined;
        this.panel.dispose();
        for (const d of this.disposables) { d.dispose(); }
    }
}
