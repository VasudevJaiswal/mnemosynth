/**
 * MNEMOSYNTH — Causal Chains Panel
 *
 * Visualize Decision → Reason → Outcome DAGs.
 * Browse past decisions by topic and understand why choices were made.
 */

import * as vscode from 'vscode';

export class CausalPanel {
    public static currentPanel: CausalPanel | undefined;
    private static readonly viewType = 'mnemosynth.causalPanel';
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri): void {
        const column = vscode.window.activeTextEditor?.viewColumn ?? vscode.ViewColumn.One;

        if (CausalPanel.currentPanel) {
            CausalPanel.currentPanel.panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            CausalPanel.viewType,
            '🔗 Causal Chains',
            column,
            { enableScripts: true, retainContextWhenHidden: true }
        );

        CausalPanel.currentPanel = new CausalPanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, private extensionUri: vscode.Uri) {
        this.panel = panel;
        this.panel.webview.html = this.getHtml();
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
    }

    private dispose(): void {
        CausalPanel.currentPanel = undefined;
        this.panel.dispose();
        this.disposables.forEach(d => d.dispose());
    }

    private getHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Causal Memory Chains</title>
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
  .header h1 { font-size: 18px; font-weight: 600; margin: 0; }
  .header .badge {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: 3px 8px;
    border-radius: 4px;
    background: rgba(168, 85, 247, 0.15);
    color: #c084fc;
    font-weight: 600;
  }
  .desc { color: var(--vscode-descriptionForeground); font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
  .dag {
    display: flex;
    align-items: center;
    gap: 0;
    padding: 20px 0;
    margin-bottom: 20px;
    overflow-x: auto;
  }
  .dag-node {
    padding: 14px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    min-width: 120px;
    border: 1px solid;
  }
  .dag-node.decision {
    background: rgba(99, 102, 241, 0.1);
    border-color: rgba(99, 102, 241, 0.3);
    color: #818cf8;
  }
  .dag-node.reason {
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
    color: #fbbf24;
  }
  .dag-node.outcome {
    background: rgba(16, 185, 129, 0.1);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }
  .dag-arrow {
    font-size: 18px;
    color: var(--vscode-descriptionForeground);
    padding: 0 8px;
    flex-shrink: 0;
  }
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
</style>
</head>
<body>
  <div class="header">
    <span style="font-size: 24px;">🔗</span>
    <div>
      <h1>Causal Memory Chains</h1>
      <span class="badge">Phase 5</span>
    </div>
  </div>

  <p class="desc">Track decisions and their outcomes as directed acyclic graphs (DAGs). Every chain records <strong>what was decided</strong>, <strong>why</strong>, and <strong>what happened</strong>.</p>

  <div class="dag">
    <div class="dag-node decision">🎯 Decision</div>
    <span class="dag-arrow">→</span>
    <div class="dag-node reason">💡 Reason</div>
    <span class="dag-arrow">→</span>
    <div class="dag-node outcome">✅ Outcome</div>
  </div>

  <div class="card">
    <h3>📝 Record Chains</h3>
    <p>Capture the full context of every architectural, design, or technical decision.</p>
    <code class="code">engine = CausalChainEngine(brain)
engine.record_chain(
    decision="Switched from PostgreSQL to SQLite",
    reasons=["Zero-config deployment", "Single-user workload"],
    outcome="Reduced setup time from 30min to 0"
)</code>
  </div>

  <div class="card">
    <h3>🔍 Search Decisions</h3>
    <p>Query past decisions by topic. Find out why specific choices were made.</p>
    <code class="code">chains = engine.search("database decisions")
# Returns all chains related to database choices</code>
  </div>

  <div class="card">
    <h3>📋 LLM Digests</h3>
    <p>Generate XML digests of relevant causal chains for injection into LLM prompts.</p>
    <code class="code">digest = engine.get_digest("why did we switch databases?")
# Returns &lt;causal_chains&gt;...&lt;/causal_chains&gt; XML block</code>
  </div>
</body>
</html>`;
    }
}
