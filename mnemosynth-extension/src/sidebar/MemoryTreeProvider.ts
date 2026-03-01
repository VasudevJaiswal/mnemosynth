/**
 * MNEMOSYNTH — Sidebar Memory Tree Provider
 * 
 * TreeDataProvider that displays memories grouped by type (Episodic/Semantic/Procedural).
 * Each node shows content preview, confidence badge, and age.
 */

import * as vscode from 'vscode';
import { McpClient } from '../mcp-client';
import { MemoryNode, MemoryType, MemoryStats } from '../types';

/** Type-category node or individual memory leaf node. */
type TreeElement = CategoryNode | MemoryTreeItem;

interface CategoryNode {
    kind: 'category';
    type: MemoryType;
    label: string;
    count: number;
    icon: string;
    color: string;
}

class MemoryTreeItem {
    kind = 'memory' as const;
    constructor(public memory: MemoryNode) { }
}

const TYPE_META: Record<MemoryType, { label: string; icon: string; color: vscode.ThemeColor }> = {
    episodic: { label: 'Episodic', icon: 'calendar', color: new vscode.ThemeColor('charts.blue') },
    semantic: { label: 'Semantic', icon: 'symbol-class', color: new vscode.ThemeColor('charts.green') },
    procedural: { label: 'Procedural', icon: 'tools', color: new vscode.ThemeColor('charts.yellow') },
};

export class MemoryTreeProvider implements vscode.TreeDataProvider<TreeElement> {
    private _onDidChangeTreeData = new vscode.EventEmitter<TreeElement | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private memories: MemoryNode[] = [];
    private stats: MemoryStats | null = null;

    constructor(private client: McpClient) { }

    /** Refresh the tree by fetching latest data from MCP server. */
    async refresh(): Promise<void> {
        if (!this.client.isConnected) {
            this.memories = [];
            this.stats = null;
            this._onDidChangeTreeData.fire(undefined);
            return;
        }

        try {
            // Fetch all types via search
            const [episodic, semantic, procedural, stats] = await Promise.all([
                this.client.searchMemory('', 50).catch(() => []),
                this.client.searchMemory('', 50).catch(() => []),
                this.client.searchMemory('', 50).catch(() => []),
                this.client.getStats().catch(() => null),
            ]);

            // De-duplicate by id
            const all = [...episodic, ...semantic, ...procedural];
            const seen = new Set<string>();
            this.memories = [];
            for (const m of all) {
                if (m.id && !seen.has(m.id)) {
                    seen.add(m.id);
                    this.memories.push(m);
                }
            }

            this.stats = stats;
        } catch {
            this.memories = [];
            this.stats = null;
        }

        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: TreeElement): vscode.TreeItem {
        if ('kind' in element && element.kind === 'category') {
            return this.getCategoryTreeItem(element);
        }
        return this.getMemoryTreeItem((element as MemoryTreeItem).memory);
    }

    getChildren(element?: TreeElement): TreeElement[] {
        if (!element) {
            // Root: show categories
            const grouped = this.groupByType();
            const categories: CategoryNode[] = [];

            for (const type of ['episodic', 'semantic', 'procedural'] as MemoryType[]) {
                const count = grouped[type]?.length ?? 0;
                const meta = TYPE_META[type];
                categories.push({
                    kind: 'category',
                    type,
                    label: meta.label,
                    count,
                    icon: meta.icon,
                    color: type,
                });
            }

            return categories;
        }

        if ('kind' in element && element.kind === 'category') {
            const grouped = this.groupByType();
            return (grouped[element.type] || []).map((m) => new MemoryTreeItem(m));
        }

        return [];
    }

    getParent(): TreeElement | undefined {
        return undefined;
    }

    /** Get total memory count for status bar. */
    get totalCount(): number {
        return this.stats?.total ?? this.memories.length;
    }

    // ── Private ────────────────────────────────────────────────────

    private getCategoryTreeItem(cat: CategoryNode): vscode.TreeItem {
        const item = new vscode.TreeItem(
            `${cat.label} (${cat.count})`,
            cat.count > 0
                ? vscode.TreeItemCollapsibleState.Expanded
                : vscode.TreeItemCollapsibleState.Collapsed
        );
        item.iconPath = new vscode.ThemeIcon(TYPE_META[cat.type].icon, TYPE_META[cat.type].color);
        item.contextValue = 'category';
        item.tooltip = `${cat.count} ${cat.label.toLowerCase()} memories`;
        return item;
    }

    private getMemoryTreeItem(mem: MemoryNode): vscode.TreeItem {
        const conf = Math.round((mem.confidence ?? 0.85) * 100);
        const preview = (mem.content || '').slice(0, 80) + ((mem.content || '').length > 80 ? '…' : '');
        const age = this.getAge(mem.created_at);

        const item = new vscode.TreeItem(preview, vscode.TreeItemCollapsibleState.None);
        item.description = `${conf}%  ·  ${age}`;
        item.tooltip = new vscode.MarkdownString(
            `**${mem.content}**\n\n` +
            `| Field | Value |\n|---|---|\n` +
            `| Type | ${mem.type} |\n` +
            `| Confidence | ${conf}% |\n` +
            `| Status | ${mem.status} |\n` +
            `| Created | ${mem.created_at} |\n` +
            `| ID | \`${mem.id}\` |`
        );

        const typeKey = (mem.type || 'semantic') as MemoryType;
        item.iconPath = new vscode.ThemeIcon(
            this.getConfidenceIcon(mem.confidence ?? 0.85),
            TYPE_META[typeKey]?.color
        );

        item.contextValue = 'memory';
        item.command = {
            command: 'mnemosynth.inspectProvenance',
            title: 'Inspect',
            arguments: [mem.id],
        };

        return item;
    }

    private getConfidenceIcon(confidence: number): string {
        if (confidence >= 0.8) { return 'circle-filled'; }
        if (confidence >= 0.5) { return 'circle-outline'; }
        return 'debug-breakpoint-unverified';
    }

    private getAge(isoDate: string): string {
        try {
            const d = new Date(isoDate);
            const ms = Date.now() - d.getTime();
            const mins = Math.floor(ms / 60000);
            if (mins < 60) { return `${mins}m`; }
            const hrs = Math.floor(mins / 60);
            if (hrs < 24) { return `${hrs}h`; }
            const days = Math.floor(hrs / 24);
            if (days < 30) { return `${days}d`; }
            return `${Math.floor(days / 30)}mo`;
        } catch {
            return '';
        }
    }

    private groupByType(): Record<MemoryType, MemoryNode[]> {
        const grouped: Record<MemoryType, MemoryNode[]> = {
            episodic: [],
            semantic: [],
            procedural: [],
        };
        for (const m of this.memories) {
            const t = (m.type || 'semantic') as MemoryType;
            if (grouped[t]) { grouped[t].push(m); }
        }
        return grouped;
    }
}
