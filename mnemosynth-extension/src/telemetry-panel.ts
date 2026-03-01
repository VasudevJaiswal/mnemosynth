/**
 * MNEMOSYNTH — Telemetry Dashboard Panel
 *
 * OpenTelemetry metrics visualization: operation counters,
 * latency histograms, and traced operation inspection.
 */

import * as vscode from 'vscode';

export class TelemetryPanel {
    public static currentPanel: TelemetryPanel | undefined;
    private static readonly viewType = 'mnemosynth.telemetryPanel';
    private readonly panel: vscode.WebviewPanel;
    private disposables: vscode.Disposable[] = [];

    public static createOrShow(extensionUri: vscode.Uri): void {
        const column = vscode.window.activeTextEditor?.viewColumn ?? vscode.ViewColumn.One;

        if (TelemetryPanel.currentPanel) {
            TelemetryPanel.currentPanel.panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            TelemetryPanel.viewType,
            '📊 Telemetry',
            column,
            { enableScripts: true, retainContextWhenHidden: true }
        );

        TelemetryPanel.currentPanel = new TelemetryPanel(panel, extensionUri);
    }

    private constructor(panel: vscode.WebviewPanel, private extensionUri: vscode.Uri) {
        this.panel = panel;
        this.panel.webview.html = this.getHtml();
        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
    }

    private dispose(): void {
        TelemetryPanel.currentPanel = undefined;
        this.panel.dispose();
        this.disposables.forEach(d => d.dispose());
    }

    private getHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Telemetry Dashboard</title>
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
    background: rgba(14, 165, 233, 0.15);
    color: #38bdf8;
    font-weight: 600;
  }
  .desc { color: var(--vscode-descriptionForeground); font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 20px; }
  .metric-card {
    background: var(--vscode-editor-background);
    border: 1px solid var(--vscode-widget-border);
    border-radius: 8px;
    padding: 16px;
    text-align: center;
  }
  .metric-card .icon { font-size: 20px; margin-bottom: 6px; }
  .metric-card .value { font-size: 22px; font-weight: 700; }
  .metric-card .label { font-size: 11px; color: var(--vscode-descriptionForeground); margin-top: 4px; }
  .metric-card.purple .value { color: #818cf8; }
  .metric-card.green .value { color: #34d399; }
  .metric-card.blue .value { color: #38bdf8; }
  .metric-card.orange .value { color: #fb923c; }
  .metric-card.pink .value { color: #f472b6; }
  .metric-card.yellow .value { color: #fbbf24; }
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
  .bar-chart {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 80px;
    padding: 12px 0;
  }
  .bar {
    flex: 1;
    border-radius: 4px 4px 0 0;
    min-width: 20px;
    transition: height 0.3s;
  }
</style>
</head>
<body>
  <div class="header">
    <span style="font-size: 24px;">📊</span>
    <div>
      <h1>Telemetry Dashboard</h1>
      <span class="badge">OpenTelemetry</span>
    </div>
  </div>

  <p class="desc">Full observability for all memory operations. Traces, metrics, and histograms — with or without an OpenTelemetry collector.</p>

  <div class="grid">
    <div class="metric-card purple">
      <div class="icon">📝</div>
      <div class="value">remember</div>
      <div class="label">Store operations</div>
    </div>
    <div class="metric-card green">
      <div class="icon">🔍</div>
      <div class="value">recall</div>
      <div class="label">Search operations</div>
    </div>
    <div class="metric-card blue">
      <div class="icon">📋</div>
      <div class="value">digest</div>
      <div class="label">Context compression</div>
    </div>
    <div class="metric-card orange">
      <div class="icon">💤</div>
      <div class="value">dream</div>
      <div class="label">Consolidation runs</div>
    </div>
    <div class="metric-card pink">
      <div class="icon">💜</div>
      <div class="value">sentiment</div>
      <div class="label">Emotion scoring</div>
    </div>
    <div class="metric-card yellow">
      <div class="icon">🛡️</div>
      <div class="value">immune</div>
      <div class="label">Security screening</div>
    </div>
  </div>

  <div class="card">
    <h3>⚡ Instrument Brain</h3>
    <p>Zero-effort instrumentation. Wrap your brain instance and all operations emit traces + metrics automatically.</p>
    <code class="code">from mnemosynth.telemetry import instrument_brain, get_metrics

instrument_brain(brain)
brain.remember("traced!")
brain.recall("test query")

stats = get_metrics()
# {remember_total: 42, recall_duration_ms_avg: 3.2, dream_total: 5, ...}</code>
  </div>

  <div class="card">
    <h3>📈 Metrics Tracked</h3>
    <p>Every operation records: total count, average duration (ms), p99 latency, and per-operation error rate.</p>
    <code class="code">Counters:     remember_total, recall_total, dream_total, digest_total
Histograms:   remember_duration_ms, recall_duration_ms, dream_duration_ms
Percentiles:  _p50, _p95, _p99 for each histogram
Errors:       operation_errors_total</code>
  </div>

  <div class="card">
    <h3>🔭 TracedMnemosynth</h3>
    <p>Pre-instrumented wrapper class — all operations automatically traced without manual setup.</p>
    <code class="code">from mnemosynth.telemetry import TracedMnemosynth

brain = TracedMnemosynth()   # All ops traced automatically
brain.remember("efficient!")</code>
  </div>
</body>
</html>`;
    }
}
