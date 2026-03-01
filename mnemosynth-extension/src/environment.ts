/**
 * MNEMOSYNTH — Pip Installer & Environment Setup
 *
 * Manages the Python environment: detect, install, and verify
 * the mnemosynth pip package directly from VS Code.
 */

import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface PythonEnvInfo {
    python: string;
    version: string;
    mnemosynthInstalled: boolean;
    mnemosynthVersion: string;
    mlInstalled: boolean;
    pipPath: string;
}

export class EnvironmentManager implements vscode.Disposable {
    private outputChannel: vscode.OutputChannel;

    constructor() {
        this.outputChannel = vscode.window.createOutputChannel('MNEMOSYNTH Setup');
    }

    /** Detect Python environment and mnemosynth installation status. */
    async detect(): Promise<PythonEnvInfo> {
        const config = vscode.workspace.getConfiguration('mnemosynth');
        const pythonPath = config.get<string>('pythonPath', 'python3');

        const info: PythonEnvInfo = {
            python: pythonPath,
            version: 'unknown',
            mnemosynthInstalled: false,
            mnemosynthVersion: '',
            mlInstalled: false,
            pipPath: '',
        };

        // Check Python version
        try {
            const { stdout } = await execAsync(`${pythonPath} --version`);
            info.version = stdout.trim().replace('Python ', '');
        } catch {
            throw new Error(`Python not found at "${pythonPath}". Please configure mnemosynth.pythonPath.`);
        }

        // Check pip
        try {
            const { stdout } = await execAsync(`${pythonPath} -m pip --version`);
            info.pipPath = stdout.trim();
        } catch {
            throw new Error('pip is not available. Install pip first.');
        }

        // Check mnemosynth
        try {
            const { stdout } = await execAsync(
                `${pythonPath} -c "import mnemosynth; print(mnemosynth.__version__)"`
            );
            info.mnemosynthInstalled = true;
            info.mnemosynthVersion = stdout.trim();
        } catch {
            info.mnemosynthInstalled = false;
        }

        // Check ML dependencies
        if (info.mnemosynthInstalled) {
            try {
                await execAsync(`${pythonPath} -c "import sentence_transformers"`);
                info.mlInstalled = true;
            } catch {
                info.mlInstalled = false;
            }
        }

        return info;
    }

    /** Install mnemosynth via pip. */
    async installMnemosynth(withMl = false): Promise<boolean> {
        const config = vscode.workspace.getConfiguration('mnemosynth');
        const pythonPath = config.get<string>('pythonPath', 'python3');
        const pkg = withMl ? '"mnemosynth[ml]"' : 'mnemosynth';

        this.outputChannel.show();
        this.outputChannel.appendLine(`Installing ${pkg}...\n`);

        return vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: `MNEMOSYNTH: Installing ${pkg}...`,
                cancellable: false,
            },
            async (progress) => {
                try {
                    progress.report({ increment: 10, message: 'Running pip install...' });

                    const { stdout, stderr } = await execAsync(
                        `${pythonPath} -m pip install ${pkg}`,
                        { timeout: 300000 } // 5 minute timeout for ML deps
                    );

                    this.outputChannel.appendLine(stdout);
                    if (stderr) { this.outputChannel.appendLine(stderr); }

                    progress.report({ increment: 90, message: 'Done!' });

                    vscode.window.showInformationMessage(
                        `MNEMOSYNTH: ${pkg} installed successfully!`,
                        'Reload Window'
                    ).then((action) => {
                        if (action === 'Reload Window') {
                            vscode.commands.executeCommand('workbench.action.reloadWindow');
                        }
                    });

                    return true;
                } catch (err: any) {
                    this.outputChannel.appendLine(`\nERROR: ${err.message}`);
                    vscode.window.showErrorMessage(
                        `MNEMOSYNTH: Installation failed. Check the output channel for details.`
                    );
                    return false;
                }
            }
        );
    }

    /** Upgrade mnemosynth to latest version. */
    async upgradeMnemosynth(): Promise<boolean> {
        const config = vscode.workspace.getConfiguration('mnemosynth');
        const pythonPath = config.get<string>('pythonPath', 'python3');

        return vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'MNEMOSYNTH: Upgrading...',
                cancellable: false,
            },
            async () => {
                try {
                    await execAsync(`${pythonPath} -m pip install --upgrade mnemosynth`);
                    vscode.window.showInformationMessage('MNEMOSYNTH: Upgraded successfully!');
                    return true;
                } catch (err: any) {
                    vscode.window.showErrorMessage(`MNEMOSYNTH: Upgrade failed — ${err.message}`);
                    return false;
                }
            }
        );
    }

    /** Show full environment diagnostics in a webview. */
    async showDiagnostics(): Promise<void> {
        let info: PythonEnvInfo;
        try {
            info = await this.detect();
        } catch (err: any) {
            vscode.window.showErrorMessage(`MNEMOSYNTH: ${err.message}`);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'mnemosynthDiag',
            'MNEMOSYNTH — Environment',
            vscode.ViewColumn.Active,
            { enableScripts: true }
        );

        panel.webview.html = this.buildDiagHtml(info);

        panel.webview.onDidReceiveMessage(async (msg) => {
            switch (msg.command) {
                case 'installBase':
                    await this.installMnemosynth(false);
                    break;
                case 'installMl':
                    await this.installMnemosynth(true);
                    break;
                case 'upgrade':
                    await this.upgradeMnemosynth();
                    break;
            }
        });
    }

    private buildDiagHtml(info: PythonEnvInfo): string {
        const check = (ok: boolean) => ok
            ? '<span style="color:#66bb6a">● Installed</span>'
            : '<span style="color:#ef5350">● Not Installed</span>';

        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MNEMOSYNTH Environment</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0e1a;
      color: #e0e0e0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      padding: 32px;
    }
    .container { max-width: 640px; margin: 0 auto; }

    h1 {
      font-size: 22px;
      font-weight: 700;
      background: linear-gradient(135deg, #4fc3f7, #66bb6a);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 4px;
      letter-spacing: 1.5px;
    }
    .subtitle { color: #666; font-size: 13px; margin-bottom: 28px; }

    .card {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
      transition: border-color 0.2s;
    }
    .card:hover { border-color: rgba(255,255,255,0.12); }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .card-title { font-size: 14px; font-weight: 600; }
    .card-status { font-size: 12px; }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 13px;
      border-bottom: 1px solid rgba(255,255,255,0.03);
    }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #888; }
    .detail-value { font-weight: 500; font-family: monospace; }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 10px 20px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.05);
      color: #e0e0e0;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      margin-right: 8px;
      margin-top: 8px;
    }
    .btn:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.2); }
    .btn-primary {
      background: linear-gradient(135deg, rgba(79,195,247,0.2), rgba(102,187,106,0.2));
      border-color: rgba(79,195,247,0.3);
    }
    .btn-primary:hover {
      background: linear-gradient(135deg, rgba(79,195,247,0.3), rgba(102,187,106,0.3));
    }

    .section-title {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 12px;
      margin-top: 24px;
    }

    .feature-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 12px;
    }
    .feature {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      padding: 8px 12px;
      background: rgba(255,255,255,0.02);
      border-radius: 6px;
    }
    .feature-dot { width: 6px; height: 6px; border-radius: 50%; }
    .feature-dot.on { background: #66bb6a; box-shadow: 0 0 6px #66bb6a; }
    .feature-dot.off { background: #ef5350; }
  </style>
</head>
<body>
  <div class="container">
    <h1>MNEMOSYNTH</h1>
    <div class="subtitle">Environment & Setup Diagnostics</div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Python Environment</span>
        <span class="card-status" style="color:#66bb6a">● Ready</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Python</span>
        <span class="detail-value">${info.python}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Version</span>
        <span class="detail-value">${info.version}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Mnemosynth Package</span>
        ${check(info.mnemosynthInstalled)}
      </div>
      <div class="detail-row">
        <span class="detail-label">Version</span>
        <span class="detail-value">${info.mnemosynthVersion || '—'}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">ML Dependencies</span>
        ${check(info.mlInstalled)}
      </div>

      ${!info.mnemosynthInstalled ? `
      <div class="section-title">Quick Install</div>
      <button class="btn btn-primary" onclick="install('installBase')">Install mnemosynth</button>
      <button class="btn" onclick="install('installMl')">Install with ML (recommended)</button>
      ` : `
      <button class="btn" onclick="install('upgrade')" style="margin-top:12px">Check for Updates</button>
      ${!info.mlInstalled ? '<button class="btn btn-primary" onclick="install(\'installMl\')" style="margin-top:12px">Add ML Dependencies</button>' : ''}
      `}
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Extension Capabilities</span>
      </div>
      <div class="feature-grid">
        <div class="feature"><span class="feature-dot ${info.mnemosynthInstalled ? 'on' : 'off'}"></span> Memory Storage</div>
        <div class="feature"><span class="feature-dot ${info.mnemosynthInstalled ? 'on' : 'off'}"></span> Semantic Search</div>
        <div class="feature"><span class="feature-dot ${info.mnemosynthInstalled ? 'on' : 'off'}"></span> Knowledge Graph</div>
        <div class="feature"><span class="feature-dot ${info.mnemosynthInstalled ? 'on' : 'off'}"></span> Dream Consolidation</div>
        <div class="feature"><span class="feature-dot ${info.mlInstalled ? 'on' : 'off'}"></span> NLI Contradiction</div>
        <div class="feature"><span class="feature-dot ${info.mlInstalled ? 'on' : 'off'}"></span> Sentiment Analysis</div>
        <div class="feature"><span class="feature-dot ${info.mlInstalled ? 'on' : 'off'}"></span> Vector Embeddings</div>
        <div class="feature"><span class="feature-dot on"></span> 3D Memory Graph</div>
      </div>
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    function install(cmd) { vscode.postMessage({ command: cmd }); }
  </script>
</body>
</html>`;
    }

    dispose(): void {
        this.outputChannel.dispose();
    }
}
