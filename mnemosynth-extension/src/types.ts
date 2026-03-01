/**
 * MNEMOSYNTH — Core TypeScript types matching the Python backend.
 */

/** Memory types mirroring human cognitive architecture. */
export type MemoryType = 'episodic' | 'semantic' | 'procedural';

/** Lifecycle status of a memory. */
export type MemoryStatus = 'active' | 'deprecated' | 'quarantined';

/** A single memory unit returned from the MCP server. */
export interface MemoryNode {
    id: string;
    content: string;
    type: MemoryType;
    confidence: number;
    created_at: string;
    last_accessed?: string;
    access_count?: number;
    status: MemoryStatus;
    sentiment_score?: number;
    corroboration_count?: number;
    supersedes?: string;
    superseded_by?: string;
    tags?: string[];
}

/** Memory statistics returned by get_stats. */
export interface MemoryStats {
    total: number;
    episodic: number;
    semantic: number;
    procedural: number;
    active: number;
    deprecated: number;
    quarantined: number;
}

/** Result from the dream consolidation tool. */
export interface DreamReport {
    success: boolean;
    promoted: number;
    contradictions_resolved: number;
    decayed: number;
    message?: string;
    error?: string;
}

/** Provenance audit trail for a memory. */
export interface Provenance {
    id: string;
    content: string;
    type: MemoryType;
    confidence: number;
    status: MemoryStatus;
    created_at: string;
    last_accessed: string;
    access_count: number;
    corroboration_count: number;
    source: {
        session_id: string;
        extraction_method: string;
        original_text: string;
        model_used: string;
        reliability: number;
    };
    supersedes?: string;
    superseded_by?: string;
    relationships: Array<{
        source: string;
        target: string;
        type: string;
        confidence: number;
    }>;
}

/** Result from add_memory tool. */
export interface AddMemoryResult {
    success: boolean;
    id?: string;
    type?: MemoryType;
    confidence?: number;
    message?: string;
    error?: string;
}

/** Contradiction pair. */
export interface Contradiction {
    old: { id: string; content: string; confidence: number };
    new: { id: string; content: string; confidence: number };
    resolved: boolean;
}

/** Graph data for the 3D webview. */
export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}

export interface GraphNode {
    id: string;
    content: string;
    type: MemoryType;
    confidence: number;
    status: MemoryStatus;
    created_at: string;
    val?: number;          // node size (based on confidence)
    color?: string;        // assigned by type
    opacity?: number;      // based on decay/freshness
}

export interface GraphLink {
    source: string;
    target: string;
    relation_type: string;
    confidence: number;
    color?: string;
}

/** Messages sent between extension and webview. */
export type WebviewMessage =
    | { type: 'graphData'; data: GraphData }
    | { type: 'themeChange'; theme: string }
    | { type: 'filterUpdate'; filters: GraphFilters }
    | { type: 'nodeClicked'; nodeId: string }
    | { type: 'nodeDetail'; data: Provenance }
    | { type: 'error'; message: string };

export interface GraphFilters {
    types: MemoryType[];
    minConfidence: number;
    daysBack: number;
}
