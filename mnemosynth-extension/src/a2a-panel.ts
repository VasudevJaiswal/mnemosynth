/**
 * MNEMOSYNTH — A2A Protocol Panel
 *
 * Agent-to-Agent protocol dashboard for managing inter-agent memory sharing.
 * Shows registered agents, shared memories, and A2A message log.
 */

import * as vscode from 'vscode';

export class A2APanel {
    public static currentPanel: A2APanel | undefined;
    private static readonly viewType = 'mnemosynth.a2aPanel';
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri): void {
        const column = vscode.window.activeTextEditor?.viewColumn ?? vscode.ViewColumn.One;

        if (A2APanel.currentPanel) {
            A2APanel.currentPanel.panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            A2APanel.viewType,
            '🤝 A2A Protocol',
            column,
            { enableScripts: true, retainContextWhenHidden: true }
        );

        A2APanel.currentPanel = new A2APanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, private extensionUri: vscode.Uri) {
        this.panel = panel;
        this.panel.webview.html = this.getHtml();
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
    }

    private dispose(): void {
        A2APanel.currentPanel = undefined;
        this.panel.dispose();
        this.disposables.forEach(d => d.dispose());
    }

    private getHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>A2A Protocol</title>
<style>
  body {
    font-family: var(--vscode-font-family);
    color: var(--vscode-foreground);
    background: var(--vscode-editor-background);
    padding: 24px;
    margin: 0;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--vscode-widget-border);
  }
  .header h1 {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
  }
  .header .badge {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: 3px 8px;
    border-radius: 4px;
    background: rgba(99, 102, 241, 0.15);
    color: #818cf8;
    font-weight: 600;
  }
  .desc { color: var(--vscode-descriptionForeground); font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
  .card {
    background: var(--vscode-editor-background);
    border: 1px solid var(--vscode-widget-border);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 12px;
  }
  .card h3 { margin: 0 0 8px; font-size: 14px; display: flex; align-items: center; gap: 8px; }
  .card p { margin: 0; color: var(--vscode-descriptionForeground); font-size: 12px; line-height: 1.6; }
  .code {
    font-family: var(--vscode-editor-font-family);
    font-size: 12px;
    background: var(--vscode-textCodeBlock-background);
    padding: 12px;
    border-radius: 6px;
    margin: 8px 0 0;
    white-space: pre;
    overflow-x: auto;
    display: block;
  }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .stat { text-align: center; padding: 12px; }
  .stat .num { font-size: 24px; font-weight: 700; color: #818cf8; }
  .stat .label { font-size: 11px; color: var(--vscode-descriptionForeground); margin-top: 4px; }
</style>
</head>
<body>
  <div class="header">
    <span style="font-size: 24px;">🤝</span>
    <div>
      <h1>Agent-to-Agent Protocol</h1>
      <span class="badge">Phase 7</span>
    </div>
  </div>

  <p class="desc">Cross-agent memory sharing with visibility controls. Register agents, share memories, send requests, and coordinate knowledge across your entire AI fleet.</p>

  <div class="grid" style="margin-bottom: 20px;">
    <div class="card stat"><div class="num">∞</div><div class="label">Supported Agents</div></div>
    <div class="card stat"><div class="num">3</div><div class="label">Visibility Levels</div></div>
  </div>

  <div class="card">
    <h3>📡 Register Agents</h3>
    <p>Register agents with capabilities and metadata. Agents can discover each other and request specific memory types.</p>
    <code class="code">proto.register_agent("researcher", capabilities=["search", "analyze"])</code>
  </div>

  <div class="card">
    <h3>🔄 Share Memories</h3>
    <p>Share memories across agents with visibility controls: private (default), shared (team), or public (all agents).</p>
    <code class="code">proto.share_memory("User prefers dark mode", source_agent="coder", visibility="shared")</code>
  </div>

  <div class="card">
    <h3>📨 Request Memories</h3>
    <p>Agents can request specific memories from the shared pool using structured MemoryRequest/MemoryResponse.</p>
    <code class="code">response = proto.handle_request(MemoryRequest(agent_id="coder", query="user preferences"))</code>
  </div>

  <div class="card">
    <h3>💓 Heartbeats & Discovery</h3>
    <p>Agents send heartbeats to indicate availability. Other agents can discover active peers and their capabilities.</p>
    <code class="code">agents = proto.get_active_agents()
proto.heartbeat("researcher")</code>
  </div>
</body>
</html>`;
    }
}
