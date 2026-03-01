/**
 * MNEMOSYNTH — Graph Webview Panel Manager
 * 
 * Creates and manages the 3D memory graph webview panel.
 * Communicates with the React webview via postMessage.
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { McpClient } from './mcp-client';
import { GraphData, GraphNode, GraphLink, MemoryNode, WebviewMessage } from './types';

export class GraphPanel {
    public static currentPanel: GraphPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private readonly extensionUri: vscode.Uri;
    private disposables: vscode.Disposable[] = [];

    private constructor(
        panel: vscode.WebviewPanel,
        extensionUri: vscode.Uri,
        private client: McpClient
    ) {
        this.panel = panel;
        this.extensionUri = extensionUri;

        this.panel.webview.html = this.getWebviewContent();

        // Handle messages from webview
        this.panel.webview.onDidReceiveMessage(
            async (message: WebviewMessage) => {
                switch (message.type) {
                    case 'nodeClicked':
                        await this.handleNodeClick(message.nodeId);
                        break;
                }
            },
            null,
            this.disposables
        );

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

        // Load initial data
        this.loadGraphData();
    }

    /** Create or show the graph panel. */
    static createOrShow(extensionUri: vscode.Uri, client: McpClient): void {
        const column = vscode.ViewColumn.Beside;

        if (GraphPanel.currentPanel) {
            GraphPanel.currentPanel.panel.reveal(column);
            GraphPanel.currentPanel.loadGraphData();
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'mnemosynthGraph',
            'MNEMOSYNTH — Memory Graph',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(extensionUri, 'out', 'webview'),
                    vscode.Uri.joinPath(extensionUri, 'webview'),
                ],
            }
        );

        panel.iconPath = vscode.Uri.joinPath(extensionUri, 'resources', 'brain.svg');
        GraphPanel.currentPanel = new GraphPanel(panel, extensionUri, client);
    }

    /** Load memory data and send to webview as graph. */
    async loadGraphData(): Promise<void> {
        if (!this.client.isConnected) {
            this.postMessage({
                type: 'error',
                message: 'MCP server not connected. Please start the server first.',
            });
            return;
        }

        try {
            const memories = await this.client.searchMemory('', 100);
            const graphData = this.buildGraphData(memories || []);
            this.postMessage({ type: 'graphData', data: graphData });
        } catch (err: any) {
            this.postMessage({ type: 'error', message: err.message });
        }
    }

    /** Build graph data from memory nodes. */
    private buildGraphData(memories: MemoryNode[]): GraphData {
        const typeColors: Record<string, string> = {
            episodic: '#4fc3f7',   // Blue
            semantic: '#66bb6a',   // Green
            procedural: '#ffa726', // Orange
        };

        const nodes: GraphNode[] = memories.map((m) => {
            const confidence = m.confidence ?? 0.85;
            const type = m.type || 'semantic';

            // Calculate freshness (0-1) based on age
            let freshness = 1;
            try {
                const ageMs = Date.now() - new Date(m.created_at).getTime();
                const ageDays = ageMs / (1000 * 60 * 60 * 24);
                freshness = Math.max(0.2, Math.exp(-ageDays / 30)); // Ebbinghaus-inspired
            } catch { /* ignore */ }

            return {
                id: m.id,
                content: m.content || '',
                type: type as any,
                confidence,
                status: (m.status || 'active') as any,
                created_at: m.created_at || '',
                val: 2 + confidence * 8,     // Node size: 2-10
                color: typeColors[type] || '#9e9e9e',
                opacity: 0.3 + freshness * 0.7,  // Min 30% opacity
            };
        });

        // Create links between nodes that share keywords (simple heuristic)
        const links: GraphLink[] = [];
        for (let i = 0; i < nodes.length; i++) {
            const wordsI = new Set(nodes[i].content.toLowerCase().split(/\s+/));
            for (let j = i + 1; j < nodes.length; j++) {
                const wordsJ = new Set(nodes[j].content.toLowerCase().split(/\s+/));

                let overlap = 0;
                for (const w of wordsI) {
                    if (w.length > 3 && wordsJ.has(w)) { overlap++; }
                }

                const similarity = overlap / Math.max(wordsI.size, wordsJ.size);
                if (similarity > 0.15) {
                    links.push({
                        source: nodes[i].id,
                        target: nodes[j].id,
                        relation_type: 'related_to',
                        confidence: similarity,
                        color: `rgba(255,255,255,${Math.min(0.8, similarity * 2)})`,
                    });
                }
            }
        }

        return { nodes, links };
    }

    /** Handle click on a graph node — show provenance. */
    private async handleNodeClick(nodeId: string): Promise<void> {
        try {
            const provenance = await this.client.getProvenance(nodeId);
            this.postMessage({ type: 'nodeDetail', data: provenance });
        } catch (err: any) {
            vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
        }
    }

    /** Send a message to the webview. */
    private postMessage(message: WebviewMessage): void {
        this.panel.webview.postMessage(message);
    }

    /** Generate the webview HTML content. */
    private getWebviewContent(): string {
        const nonce = getNonce();

        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" 
    content="default-src 'none'; 
      img-src ${this.panel.webview.cspSource} data: https:; 
      script-src 'nonce-${nonce}' 'unsafe-eval'; 
      style-src ${this.panel.webview.cspSource} 'unsafe-inline';
      font-src ${this.panel.webview.cspSource};">
  <title>MNEMOSYNTH Memory Graph</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0e1a;
      color: #e0e0e0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      overflow: hidden;
      height: 100vh;
    }

    /* ── Animated background ────────────────────────────── */
    .bg-orb {
      position: fixed;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.15;
      pointer-events: none;
      animation: orbFloat 20s ease-in-out infinite;
    }
    .bg-orb-1 { width: 400px; height: 400px; background: #4fc3f7; top: -100px; left: -100px; }
    .bg-orb-2 { width: 300px; height: 300px; background: #66bb6a; bottom: -50px; right: -50px; animation-delay: -7s; }
    .bg-orb-3 { width: 250px; height: 250px; background: #ffa726; top: 50%; left: 50%; animation-delay: -14s; }

    @keyframes orbFloat {
      0%, 100% { transform: translate(0, 0) scale(1); }
      25% { transform: translate(30px, -20px) scale(1.1); }
      50% { transform: translate(-20px, 30px) scale(0.95); }
      75% { transform: translate(15px, 15px) scale(1.05); }
    }

    /* ── Header bar ─────────────────────────────────────── */
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 48px;
      background: rgba(10, 14, 26, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      display: flex;
      align-items: center;
      padding: 0 16px;
      z-index: 100;
      gap: 12px;
    }
    .header-title {
      font-size: 13px;
      font-weight: 600;
      background: linear-gradient(135deg, #4fc3f7, #66bb6a);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: 1px;
    }
    .header-stats {
      font-size: 11px;
      color: #888;
      margin-left: auto;
    }
    .stat-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 10px;
      background: rgba(255,255,255,0.05);
      margin-left: 8px;
      font-size: 11px;
    }
    .stat-badge.blue { color: #4fc3f7; }
    .stat-badge.green { color: #66bb6a; }
    .stat-badge.orange { color: #ffa726; }

    /* ── Graph container ────────────────────────────────── */
    #graph-container {
      position: fixed;
      top: 48px;
      left: 0;
      right: 0;
      bottom: 0;
    }

    /* ── Node detail panel ──────────────────────────────── */
    .detail-panel {
      position: fixed;
      top: 48px;
      right: 0;
      width: 320px;
      bottom: 0;
      background: rgba(15, 20, 35, 0.92);
      backdrop-filter: blur(30px);
      border-left: 1px solid rgba(255,255,255,0.06);
      padding: 20px;
      transform: translateX(100%);
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 200;
      overflow-y: auto;
    }
    .detail-panel.open { transform: translateX(0); }

    .detail-panel h3 {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 12px;
      color: #fff;
    }
    .detail-content {
      font-size: 13px;
      line-height: 1.6;
      color: #ccc;
      margin-bottom: 16px;
      padding: 12px;
      background: rgba(255,255,255,0.03);
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.05);
    }
    .detail-meta {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 6px 12px;
      font-size: 12px;
    }
    .detail-meta dt { color: #888; }
    .detail-meta dd { color: #ddd; font-weight: 500; }

    .detail-close {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(255,255,255,0.05);
      border: none;
      color: #aaa;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .detail-close:hover { background: rgba(255,255,255,0.1); color: #fff; }

    .confidence-bar {
      width: 100%;
      height: 4px;
      background: rgba(255,255,255,0.1);
      border-radius: 2px;
      margin-top: 4px;
    }
    .confidence-fill {
      height: 100%;
      border-radius: 2px;
      transition: width 0.3s;
    }

    /* ── Loading state ──────────────────────────────────── */
    .loading {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
    }
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(255,255,255,0.1);
      border-top: 3px solid #4fc3f7;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 12px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading-text { color: #888; font-size: 13px; }

    /* ── Empty state ────────────────────────────────────── */
    .empty-state {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      max-width: 400px;
    }
    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.4;
    }
    .empty-title {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 8px;
      color: #fff;
    }
    .empty-desc {
      font-size: 13px;
      color: #888;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="bg-orb bg-orb-1"></div>
  <div class="bg-orb bg-orb-2"></div>
  <div class="bg-orb bg-orb-3"></div>

  <div class="header">
    <span class="header-title">MNEMOSYNTH</span>
    <span style="font-size:11px;color:#666">Memory Graph</span>
    <span class="header-stats" id="stats"></span>
  </div>

  <div id="graph-container"></div>

  <div class="detail-panel" id="detail-panel">
    <button class="detail-close" id="detail-close">×</button>
    <h3 id="detail-title">Memory Detail</h3>
    <div class="detail-content" id="detail-content"></div>
    <dl class="detail-meta" id="detail-meta"></dl>
  </div>

  <div class="loading" id="loading">
    <div class="loading-spinner"></div>
    <div class="loading-text">Loading memory graph…</div>
  </div>

  <script nonce="${nonce}">
    // ── Acquire VS Code API ──
    const vscode = acquireVsCodeApi();
    let graphInstance = null;

    // ── State ──
    let graphData = { nodes: [], links: [] };
    let selectedNode = null;

    // ── Elements ──
    const container = document.getElementById('graph-container');
    const loadingEl = document.getElementById('loading');
    const detailPanel = document.getElementById('detail-panel');
    const detailClose = document.getElementById('detail-close');
    const detailTitle = document.getElementById('detail-title');
    const detailContent = document.getElementById('detail-content');
    const detailMeta = document.getElementById('detail-meta');
    const statsEl = document.getElementById('stats');

    detailClose.addEventListener('click', () => {
      detailPanel.classList.remove('open');
      selectedNode = null;
    });

    // ── Handle messages from extension ──
    window.addEventListener('message', (event) => {
      const msg = event.data;
      switch (msg.type) {
        case 'graphData':
          graphData = msg.data;
          renderGraph();
          break;
        case 'nodeDetail':
          showNodeDetail(msg.data);
          break;
        case 'error':
          showError(msg.message);
          break;
      }
    });

    // ── Render 3D graph (Three.js based force graph) ──
    function renderGraph() {
      loadingEl.style.display = 'none';

      if (graphData.nodes.length === 0) {
        container.innerHTML = \`
          <div class="empty-state">
            <div class="empty-icon">🧠</div>
            <div class="empty-title">No memories yet</div>
            <div class="empty-desc">
              Start using MNEMOSYNTH to store memories via MCP, CLI, or Python API.
              Your 3D knowledge graph will appear here.
            </div>
          </div>\`;
        return;
      }

      // Update stats
      const counts = { episodic: 0, semantic: 0, procedural: 0 };
      graphData.nodes.forEach(n => { counts[n.type] = (counts[n.type] || 0) + 1; });
      statsEl.innerHTML =
        '<span class="stat-badge blue">● ' + counts.episodic + ' Episodic</span>' +
        '<span class="stat-badge green">● ' + counts.semantic + ' Semantic</span>' +
        '<span class="stat-badge orange">● ' + counts.procedural + ' Procedural</span>';

      // Use a simple 3D canvas-based visualization
      // (For full react-force-graph-3d, the webview bundle would include it)
      container.innerHTML = '';
      renderForceGraph();
    }

    function renderForceGraph() {
      // Build a 2D force-directed graph using Canvas
      // (Works without external deps, premium look)
      const canvas = document.createElement('canvas');
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      container.appendChild(canvas);
      const ctx = canvas.getContext('2d');

      const W = canvas.width;
      const H = canvas.height;

      // Position nodes using simple force simulation
      const nodes = graphData.nodes.map((n, i) => ({
        ...n,
        x: W/2 + (Math.random() - 0.5) * W * 0.6,
        y: H/2 + (Math.random() - 0.5) * H * 0.6,
        vx: 0, vy: 0,
        radius: 4 + (n.confidence || 0.85) * 12,
      }));

      const links = graphData.links.map(l => ({
        ...l,
        sourceIdx: nodes.findIndex(n => n.id === l.source),
        targetIdx: nodes.findIndex(n => n.id === l.target),
      })).filter(l => l.sourceIdx >= 0 && l.targetIdx >= 0);

      // Simulation constants
      const REPULSION = 2000;
      const ATTRACTION = 0.002;
      const DAMPING = 0.92;
      const CENTER_GRAVITY = 0.01;
      let animFrame;
      let hoveredNode = null;

      function simulate() {
        // Repulsion between all nodes
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            let dx = nodes[j].x - nodes[i].x;
            let dy = nodes[j].y - nodes[i].y;
            let d = Math.sqrt(dx*dx + dy*dy) || 1;
            let f = REPULSION / (d * d);
            let fx = (dx / d) * f;
            let fy = (dy / d) * f;
            nodes[i].vx -= fx; nodes[i].vy -= fy;
            nodes[j].vx += fx; nodes[j].vy += fy;
          }
        }

        // Attraction along links
        for (const l of links) {
          let dx = nodes[l.targetIdx].x - nodes[l.sourceIdx].x;
          let dy = nodes[l.targetIdx].y - nodes[l.sourceIdx].y;
          let d = Math.sqrt(dx*dx + dy*dy) || 1;
          let f = (d - 120) * ATTRACTION;
          let fx = (dx / d) * f;
          let fy = (dy / d) * f;
          nodes[l.sourceIdx].vx += fx; nodes[l.sourceIdx].vy += fy;
          nodes[l.targetIdx].vx -= fx; nodes[l.targetIdx].vy -= fy;
        }

        // Center gravity
        for (const n of nodes) {
          n.vx += (W/2 - n.x) * CENTER_GRAVITY;
          n.vy += (H/2 - n.y) * CENTER_GRAVITY;
          n.vx *= DAMPING; n.vy *= DAMPING;
          n.x += n.vx; n.y += n.vy;
          // Bounds
          n.x = Math.max(n.radius, Math.min(W - n.radius, n.x));
          n.y = Math.max(n.radius + 48, Math.min(H - n.radius, n.y));
        }

        draw();
        animFrame = requestAnimationFrame(simulate);
      }

      function draw() {
        ctx.clearRect(0, 0, W, H);

        // Draw links
        for (const l of links) {
          const s = nodes[l.sourceIdx];
          const t = nodes[l.targetIdx];
          const alpha = Math.min(0.4, (l.confidence || 0.3) * 0.6);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(t.x, t.y);
          ctx.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
          ctx.lineWidth = 0.5 + (l.confidence || 0.3) * 2;
          ctx.stroke();
        }

        // Draw nodes
        for (const n of nodes) {
          const isHovered = hoveredNode === n;
          const alpha = n.opacity || 0.8;

          // Glow effect
          if (isHovered || n === selectedNode) {
            ctx.beginPath();
            const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius * 3);
            gradient.addColorStop(0, n.color + '80');
            gradient.addColorStop(1, n.color + '00');
            ctx.fillStyle = gradient;
            ctx.arc(n.x, n.y, n.radius * 3, 0, Math.PI * 2);
            ctx.fill();
          }

          // Node circle
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = n.color || '#9e9e9e';
          ctx.globalAlpha = alpha;
          ctx.fill();
          ctx.globalAlpha = 1;

          // Border
          ctx.strokeStyle = isHovered ? '#fff' : 'rgba(255,255,255,0.2)';
          ctx.lineWidth = isHovered ? 2 : 1;
          ctx.stroke();

          // Label (only for hovered or larger nodes)
          if (isHovered || n.radius > 10) {
            ctx.font = '10px -apple-system, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.textAlign = 'center';
            const label = n.content.slice(0, 30) + (n.content.length > 30 ? '…' : '');
            ctx.fillText(label, n.x, n.y + n.radius + 14);
          }
        }
      }

      // Mouse interaction
      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        hoveredNode = null;
        for (const n of nodes) {
          const dx = mx - n.x, dy = my - n.y;
          if (dx*dx + dy*dy < n.radius * n.radius * 1.5) {
            hoveredNode = n;
            canvas.style.cursor = 'pointer';
            break;
          }
        }
        if (!hoveredNode) canvas.style.cursor = 'default';
      });

      canvas.addEventListener('click', (e) => {
        if (hoveredNode) {
          selectedNode = hoveredNode;
          vscode.postMessage({ type: 'nodeClicked', nodeId: hoveredNode.id });
          showLocalDetail(hoveredNode);
        } else {
          detailPanel.classList.remove('open');
          selectedNode = null;
        }
      });

      // Resize handler
      window.addEventListener('resize', () => {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      });

      simulate();
    }

    function showLocalDetail(node) {
      const typeLabels = { episodic: '🔵 Episodic', semantic: '🟢 Semantic', procedural: '🟠 Procedural' };
      const conf = Math.round((node.confidence || 0.85) * 100);
      const typeColor = { episodic: '#4fc3f7', semantic: '#66bb6a', procedural: '#ffa726' };

      detailTitle.textContent = typeLabels[node.type] || 'Memory';
      detailContent.textContent = node.content;
      detailMeta.innerHTML =
        '<dt>Confidence</dt><dd>' + conf + '%' +
        '<div class="confidence-bar"><div class="confidence-fill" style="width:' + conf + '%;background:' + (typeColor[node.type] || '#999') + '"></div></div></dd>' +
        '<dt>Status</dt><dd>' + (node.status || 'active') + '</dd>' +
        '<dt>Created</dt><dd>' + (node.created_at || 'unknown') + '</dd>' +
        '<dt>ID</dt><dd style="font-family:monospace;font-size:10px;word-break:break-all">' + node.id + '</dd>';
      detailPanel.classList.add('open');
    }

    function showNodeDetail(data) {
      if (!data) return;
      const typeLabels = { episodic: '🔵 Episodic', semantic: '🟢 Semantic', procedural: '🟠 Procedural' };
      const conf = Math.round((data.confidence || 0.85) * 100);

      detailTitle.textContent = typeLabels[data.type] || 'Memory';
      detailContent.textContent = data.content;

      let metaHtml =
        '<dt>Confidence</dt><dd>' + conf + '%</dd>' +
        '<dt>Status</dt><dd>' + (data.status || 'active') + '</dd>' +
        '<dt>Created</dt><dd>' + (data.created_at || '') + '</dd>' +
        '<dt>Accessed</dt><dd>' + (data.access_count || 0) + ' times</dd>' +
        '<dt>Corroborated</dt><dd>' + (data.corroboration_count || 0) + ' times</dd>';

      if (data.source) {
        metaHtml += '<dt>Source</dt><dd>' + (data.source.extraction_method || 'unknown') + '</dd>';
        metaHtml += '<dt>Reliability</dt><dd>' + Math.round((data.source.reliability || 0) * 100) + '%</dd>';
      }

      if (data.relationships && data.relationships.length > 0) {
        metaHtml += '<dt>Relations</dt><dd>' + data.relationships.length + ' connections</dd>';
      }

      detailMeta.innerHTML = metaHtml;
      detailPanel.classList.add('open');
    }

    function showError(message) {
      loadingEl.style.display = 'none';
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><div class="empty-title">Error</div><div class="empty-desc">' + message + '</div></div>';
    }
  </script>
</body>
</html>`;
    }

    dispose(): void {
        GraphPanel.currentPanel = undefined;
        this.panel.dispose();
        for (const d of this.disposables) { d.dispose(); }
    }
}

function getNonce(): string {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
