/**
 * MNEMOSYNTH — Quick Actions Webview Provider
 *
 * Sidebar panel with organized action buttons for all features.
 * Uses crisp SVG codicon-style icons that match VS Code's native look.
 */

import * as vscode from 'vscode';

/** SVG icon set — 14x14 codicon-style, currentColor fill. */
const ICONS = {
  plus: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M14 7v1H8v6H7V8H1V7h6V1h1v6h6z"/></svg>',
  search: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M15.25 14.19l-3.64-3.64a5.76 5.76 0 1 0-1.06 1.06l3.64 3.64 1.06-1.06zM6.5 11A4.5 4.5 0 1 1 11 6.5 4.5 4.5 0 0 1 6.5 11z"/></svg>',
  bookmark: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 1v14l5-3 5 3V1H3zm9 11.58l-4-2.4-4 2.4V2h8v10.58z"/></svg>',
  nodes: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="4" r="1.8"/><circle cx="8" cy="12" r="1.8"/><line x1="4" y1="4" x2="12" y2="4" stroke="currentColor" stroke-width=".8"/><line x1="4" y1="4" x2="8" y2="12" stroke="currentColor" stroke-width=".8"/><line x1="12" y1="4" x2="8" y2="12" stroke="currentColor" stroke-width=".8"/></svg>',
  timeline: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M1 3h14v1H1zm0 4h10v1H1zm0 4h12v1H1z"/><circle cx="14" cy="7.5" r="1.5"/></svg>',
  chart: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="8" width="3" height="6" rx=".5"/><rect x="6" y="5" width="3" height="9" rx=".5"/><rect x="11" y="2" width="3" height="12" rx=".5"/></svg>',
  warning: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M7.56 1.5l-6.5 12A.5.5 0 0 0 1.5 14h13a.5.5 0 0 0 .44-.74l-6.5-12a.5.5 0 0 0-.88 0zM8 5.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm0 5.5a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z"/></svg>',
  play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.5 2v12l10-6-10-6z"/></svg>',
  upload: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1L4 5h3v5h2V5h3L8 1z"/><path d="M13 10v3H3v-3H2v4h12v-4h-1z"/></svg>',
  download: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 10l4-4H9V1H7v5H4l4 4z"/><path d="M13 10v3H3v-3H2v4h12v-4h-1z"/></svg>',
  gear: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M9.1 4.4L8.6 2H7.4l-.5 2.4-.7.3-2-1.3-.9.8 1.3 2-.3.7-2.4.5v1.2l2.4.5.3.7-1.3 2 .8.9 2-1.3.7.3.5 2.4h1.2l.5-2.4.7-.3 2 1.3.9-.9-1.3-2 .3-.7 2.4-.5V6.8l-2.4-.5-.3-.7 1.3-2-.9-.8-2 1.3-.7-.3zM8 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>',
  python: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1C5.8 1 5 2 5 3.3V5h3v.7H4.3C2.8 5.7 2 7 2 8.5S2.8 11.3 4.3 11.3H5.5v-1.7c0-1 .8-1.8 1.8-1.8h3.4c.8 0 1.3-.6 1.3-1.3V3.3C12 2 11.2 1 8 1zM6.3 2.5a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zM8 15c2.2 0 3-1 3-2.3V11H8v-.7h3.7c1.5 0 2.3-1.3 2.3-2.8S13.2 4.7 11.7 4.7H10.5v1.7c0 1-.8 1.8-1.8 1.8H5.3c-.8 0-1.3.6-1.3 1.3v3.2C4 14 4.8 15 8 15zm1.7-1.5a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2z"/></svg>',
  record: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="8" r="5"/></svg>',
  eye: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 3C4.36 3 1.26 5.28 0 8.5c1.26 3.22 4.36 5.5 8 5.5s6.74-2.28 8-5.5C14.74 5.28 11.64 3 8 3zm0 9a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm0-5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>',
  heart: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 14s-5.5-3.5-5.5-7A3.5 3.5 0 0 1 8 4a3.5 3.5 0 0 1 5.5 3c0 3.5-5.5 7-5.5 7z"/></svg>',
};

export class QuickActionsWebviewProvider implements vscode.WebviewViewProvider {
  constructor(private extensionUri: vscode.Uri) { }

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = this.getHtml();

    webviewView.webview.onDidReceiveMessage((msg: any) => {
      if (msg.command) {
        vscode.commands.executeCommand(`mnemosynth.${msg.command}`);
      }
    });
  }

  private getHtml(): string {
    const ic = ICONS;
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background: transparent;
      padding: 8px;
    }
    .section { margin-bottom: 14px; }
    .section-title {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--vscode-descriptionForeground);
      margin-bottom: 6px;
      padding-left: 4px;
    }
    .btn-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
    }
    .btn {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 8px 10px;
      border-radius: 5px;
      border: 1px solid var(--vscode-button-secondaryBackground, rgba(255,255,255,0.06));
      background: var(--vscode-button-secondaryBackground, rgba(255,255,255,0.04));
      color: var(--vscode-button-secondaryForeground, #ccc);
      font-size: 11px;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;
      line-height: 1.3;
    }
    .btn:hover {
      background: var(--vscode-button-secondaryHoverBackground, rgba(255,255,255,0.08));
      border-color: var(--vscode-focusBorder, rgba(255,255,255,0.15));
      transform: translateY(-1px);
    }
    .btn:active { transform: translateY(0); }
    .btn-full { grid-column: 1 / -1; }
    .btn-primary {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border-color: var(--vscode-button-background);
      font-weight: 600;
    }
    .btn-primary:hover { background: var(--vscode-button-hoverBackground); }
    .ico { width: 14px; height: 14px; flex-shrink: 0; display: inline-flex; }
    .ico svg { width: 14px; height: 14px; }
    .divider {
      border: none;
      border-top: 1px solid var(--vscode-widget-border, rgba(255,255,255,0.06));
      margin: 12px 0;
    }
  </style>
</head>
<body>
  <div class="section">
    <div class="section-title">Memory</div>
    <div class="btn-grid">
      <button class="btn btn-primary btn-full" onclick="cmd('addMemory')"><span class="ico">${ic.plus}</span> Add Memory</button>
      <button class="btn" onclick="cmd('searchMemory')"><span class="ico">${ic.search}</span> Search</button>
      <button class="btn" onclick="cmd('rememberThis')"><span class="ico">${ic.bookmark}</span> Remember</button>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Visualize</div>
    <div class="btn-grid">
      <button class="btn" onclick="cmd('openGraph')"><span class="ico">${ic.nodes}</span> 3D Graph</button>
      <button class="btn" onclick="cmd('openTimeline')"><span class="ico">${ic.timeline}</span> Timeline</button>
      <button class="btn" onclick="cmd('showStats')"><span class="ico">${ic.chart}</span> Stats</button>
      <button class="btn" onclick="cmd('showContradictions')"><span class="ico">${ic.warning}</span> Conflicts</button>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Actions</div>
    <div class="btn-grid">
      <button class="btn btn-full" onclick="cmd('runDream')"><span class="ico">${ic.play}</span> Run Dream Consolidation</button>
      <button class="btn" onclick="cmd('exportMemories')"><span class="ico">${ic.upload}</span> Export</button>
      <button class="btn" onclick="cmd('importMemories')"><span class="ico">${ic.download}</span> Import</button>
    </div>
  </div>

  <hr class="divider">

  <div class="section">
    <div class="section-title">Settings</div>
    <div class="btn-grid">
      <button class="btn btn-full" onclick="cmd('setup')"><span class="ico">${ic.gear}</span> Setup &amp; Install Package</button>
      <button class="btn btn-full" onclick="cmd('setPythonPath')"><span class="ico">${ic.python}</span> Set Python Path</button>
      <button class="btn" onclick="cmd('toggleAutoRemember')"><span class="ico">${ic.record}</span> Auto-Mem</button>
      <button class="btn" onclick="cmd('toggleCodeLens')"><span class="ico">${ic.eye}</span> CodeLens</button>
      <button class="btn btn-full" onclick="cmd('healthCheck')"><span class="ico">${ic.heart}</span> Health Check</button>
    </div>
  </div>

  <hr class="divider">

  <div class="section">
    <div class="section-title">Phase 4-7</div>
    <div class="btn-grid">
      <button class="btn btn-full" onclick="cmd('openA2A')"><span class="ico">${ic.nodes}</span> A2A Protocol</button>
      <button class="btn" onclick="cmd('openCausalChains')"><span class="ico">${ic.timeline}</span> Causal Chains</button>
      <button class="btn" onclick="cmd('openTelemetry')"><span class="ico">${ic.chart}</span> Telemetry</button>
      <button class="btn" onclick="cmd('showAdapters')"><span class="ico">${ic.gear}</span> Adapters</button>
      <button class="btn" onclick="cmd('showSentiment')"><span class="ico">${ic.heart}</span> Sentiment</button>
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    function cmd(c) { vscode.postMessage({ command: c }); }
  </script>
</body>
</html>`;
  }
}
