import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, Code2, ExternalLink, Terminal, BookOpen, Download, Settings, Zap, Shield, Moon, Brain, Heart, Link2, Radio, BarChart3, Database } from 'lucide-react'

type DocTab = 'pypi' | 'extension'

const PYPI_URL = 'https://pypi.org/project/mnemosynth/'
const MARKETPLACE_URL = 'https://marketplace.visualstudio.com/items?itemName=Vasudev-Jaiswal.mnemosynth'
const GITHUB_URL = 'https://github.com/vasudevjaiswal/mnemosynth'

interface DocSection {
    icon: React.ReactNode
    title: string
    content: string
    code?: string
    color: string
}

const pypiSections: DocSection[] = [
    {
        icon: <Download size={20} />,
        title: 'Installation',
        content: 'Install from PyPI with a single command. No external services, no Docker, no API keys required. Everything runs locally.',
        code: `<span style="color:#34d399">$</span> pip install mnemosynth          <span style="color:#71718a"># Lightweight (keyword engines)</span>
<span style="color:#34d399">$</span> pip install "mnemosynth[ml]"     <span style="color:#71718a"># Advanced (PyTorch + Transformers)</span>
<span style="color:#34d399">$</span> pip install "mnemosynth[production]"  <span style="color:#71718a"># Qdrant + FalkorDB + PostgreSQL</span>
<span style="color:#34d399">$</span> pip install "mnemosynth[adapters]"    <span style="color:#71718a"># All framework adapters</span>`,
        color: '#34d399',
    },
    {
        icon: <Brain size={20} />,
        title: 'Three-Tier Memory',
        content: 'Cognitive architecture inspired by neuroscience. Episodic (events/conversations), Semantic (verified facts + knowledge graph), and Procedural (tools/schemas).',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth</span> <span style="color:#ff7b72">import</span> Mnemosynth

brain = <span style="color:#d2a8ff">Mnemosynth</span>()

<span style="color:#71718a"># Auto-classified by memory type</span>
brain.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"User prefers Python and dark mode"</span>)      <span style="color:#71718a"># → semantic</span>
brain.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"Yesterday we finalized the auth module"</span>) <span style="color:#71718a"># → episodic</span>
brain.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"Deploy with: docker compose up -d"</span>)       <span style="color:#71718a"># → procedural</span>`,
        color: '#8b5cf6',
    },
    {
        icon: <Shield size={20} />,
        title: 'Anti-Hallucination Engine',
        content: 'Built-in contradiction detection (DeBERTa NLI), prompt injection immune system, Ebbinghaus confidence decay, and corroboration boosting.',
        code: `<span style="color:#71718a"># Semantic search with confidence ranking</span>
results = brain.<span style="color:#d2a8ff">recall</span>(<span style="color:#a5d6ff">"What language does the user prefer?"</span>)
<span style="color:#ff7b72">for</span> r <span style="color:#ff7b72">in</span> results:
    <span style="color:#d2a8ff">print</span>(<span style="color:#a5d6ff">f"[{r.memory_type.value}] {r.content} ({r.confidence:.0%})"</span>)

<span style="color:#71718a"># Compressed context for LLM injection (&lt;150 tokens)</span>
digest = brain.<span style="color:#d2a8ff">digest</span>(<span style="color:#a5d6ff">"Starting a new project"</span>)

<span style="color:#71718a"># Dream consolidation: cluster → promote → decay</span>
report = brain.<span style="color:#d2a8ff">dream</span>()`,
        color: '#10b981',
    },
    {
        icon: <Heart size={20} />,
        title: 'Sentiment & Emotion',
        content: 'DistilBERT or keyword-based emotional valence scoring. High-emotion memories get a 20% retrieval boost — just like human brains.',
        code: `<span style="color:#71718a"># Sentiment is scored automatically on remember()</span>
node = brain.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"This was an amazing breakthrough!"</span>)
<span style="color:#d2a8ff">print</span>(node.sentiment_score)  <span style="color:#71718a"># 0.85 (strongly positive)</span>

<span style="color:#71718a"># Emotional memories rank higher in recall()</span>
results = brain.<span style="color:#d2a8ff">recall</span>(<span style="color:#a5d6ff">"breakthroughs"</span>)
<span style="color:#71718a"># → Emotional memories get 20% confidence boost</span>`,
        color: '#ec4899',
    },
    {
        icon: <Link2 size={20} />,
        title: 'Causal Memory Chains',
        content: 'Record Decision → Reason → Outcome DAGs. Search past decisions by topic and generate XML digests for LLM prompts.',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.engine.causal</span> <span style="color:#ff7b72">import</span> CausalChainEngine

engine = <span style="color:#d2a8ff">CausalChainEngine</span>(brain)
engine.<span style="color:#d2a8ff">record_chain</span>(
    decision=<span style="color:#a5d6ff">"Switched from PostgreSQL to SQLite"</span>,
    reasons=[<span style="color:#a5d6ff">"Zero-config deployment"</span>, <span style="color:#a5d6ff">"Single-user"</span>],
    outcome=<span style="color:#a5d6ff">"Reduced setup time from 30min to 0"</span>,
)`,
        color: '#a855f7',
    },
    {
        icon: <Radio size={20} />,
        title: 'Agent-to-Agent (A2A)',
        content: 'Cross-agent memory sharing with visibility controls (private/shared/public), agent registration, heartbeats, and structured request/response.',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.a2a</span> <span style="color:#ff7b72">import</span> A2AProtocol, MemoryRequest

proto = <span style="color:#d2a8ff">A2AProtocol</span>(brain)
proto.<span style="color:#d2a8ff">register_agent</span>(<span style="color:#a5d6ff">"researcher"</span>, capabilities=[<span style="color:#a5d6ff">"search"</span>])

<span style="color:#71718a"># Share across agents</span>
proto.<span style="color:#d2a8ff">share_memory</span>(<span style="color:#a5d6ff">"User prefers dark mode"</span>, source_agent=<span style="color:#a5d6ff">"coder"</span>)`,
        color: '#6366f1',
    },
    {
        icon: <BarChart3 size={20} />,
        title: 'OpenTelemetry Tracing',
        content: 'Full observability with traced operations, p99 histograms, and operation counters. Works with or without OpenTelemetry SDK installed.',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.telemetry</span> <span style="color:#ff7b72">import</span> instrument_brain, get_metrics

<span style="color:#d2a8ff">instrument_brain</span>(brain)  <span style="color:#71718a"># All ops now emit traces</span>
brain.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"traced!"</span>)

<span style="color:#d2a8ff">print</span>(<span style="color:#d2a8ff">get_metrics</span>())
<span style="color:#71718a"># {remember_total: 42, recall_duration_ms_avg: 3.2, ...}</span>`,
        color: '#0ea5e9',
    },
    {
        icon: <Database size={20} />,
        title: 'Production DB Backends',
        content: 'Scale beyond embedded stores with Qdrant (vector), FalkorDB (graph), and PostgreSQL (SQL). Install with pip install mnemosynth[production].',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.stores.qdrant_store</span> <span style="color:#ff7b72">import</span> QdrantEpisodicStore
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.stores.falkordb_store</span> <span style="color:#ff7b72">import</span> FalkorDBSemanticStore
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.stores.postgres_store</span> <span style="color:#ff7b72">import</span> PostgresStore

<span style="color:#71718a"># Connect to production databases</span>
vector_store = <span style="color:#d2a8ff">QdrantEpisodicStore</span>(url=<span style="color:#a5d6ff">"http://localhost:6333"</span>)
graph_store = <span style="color:#d2a8ff">FalkorDBSemanticStore</span>(host=<span style="color:#a5d6ff">"localhost"</span>)
sql_store = <span style="color:#d2a8ff">PostgresStore</span>(dsn=<span style="color:#a5d6ff">"postgresql://user:pass@localhost/mnemosynth"</span>)`,
        color: '#3b82f6',
    },
    {
        icon: <Terminal size={20} />,
        title: 'CLI Commands',
        content: 'Full command-line interface for serving, searching, inspecting, exporting, and managing your AI\'s memory.',
        code: `<span style="color:#34d399">$</span> mnemosynth serve              <span style="color:#71718a"># Start MCP server</span>
<span style="color:#34d399">$</span> mnemosynth stats              <span style="color:#71718a"># Memory dashboard</span>
<span style="color:#34d399">$</span> mnemosynth search "query"     <span style="color:#71718a"># Semantic search</span>
<span style="color:#34d399">$</span> mnemosynth inspect            <span style="color:#71718a"># Browse memory tree</span>
<span style="color:#34d399">$</span> mnemosynth dream              <span style="color:#71718a"># Run consolidation</span>
<span style="color:#34d399">$</span> mnemosynth export -o out.json <span style="color:#71718a"># Export to JSON</span>`,
        color: '#f97316',
    },
]

const extensionSections: DocSection[] = [
    {
        icon: <Download size={20} />,
        title: 'Install Extension',
        content: 'Available on the VS Code Marketplace. Search "MNEMOSYNTH" in the Extensions panel or install via CLI.',
        code: `<span style="color:#34d399">$</span> code --install-extension Vasudev-Jaiswal.mnemosynth

<span style="color:#71718a"># Or open VS Code → Extensions → Search "MNEMOSYNTH"</span>`,
        color: '#007ACC',
    },
    {
        icon: <BookOpen size={20} />,
        title: 'Interactive Memory Sidebar',
        content: 'Click the 🧠 icon in the Activity Bar for an organized view of your AI\'s knowledge. Memories are grouped by type: Episodic (blue), Semantic (green), Procedural (orange).',
        color: '#8b5cf6',
    },
    {
        icon: <Zap size={20} />,
        title: 'Quick Actions Dashboard',
        content: 'Built-in control panel in the sidebar. Memory (Add/Search/Remember), Visualize (3D Graph/Timeline/Stats), Actions (Dream/Export/Import), and Settings.',
        color: '#f59e0b',
    },
    {
        icon: <Brain size={20} />,
        title: '3D Knowledge Graph',
        content: 'Press Ctrl+Shift+G to visualize your AI\'s brain as a force-directed graph. Color-coded nodes by memory type, node size reflects confidence, and 3 premium dark themes (Cosmic, Neon, Minimal).',
        color: '#ec4899',
    },
    {
        icon: <Code2 size={20} />,
        title: 'IDE Integrations',
        content: 'Hover Provider shows relevant memories inline. Code Lens adds "🧠 Search memories" above classes/functions. Right-click → "Remember This" to store selected text.',
        color: '#10b981',
    },
    {
        icon: <Moon size={20} />,
        title: 'Dream Consolidation',
        content: 'Run brain-inspired memory management: clusters episodic memories (HDBSCAN), promotes to semantic facts, decays stale data, and resolves contradictions.',
        color: '#06b6d4',
    },
    {
        icon: <Settings size={20} />,
        title: 'Keyboard Shortcuts',
        content: 'Ctrl+Shift+M: Search Memory | Ctrl+Shift+R: Remember Selected Text | Ctrl+Shift+G: Open 3D Knowledge Graph',
        color: '#6366f1',
    },
    {
        icon: <Shield size={20} />,
        title: 'Privacy First',
        content: '100% local. Your code, preferences, and AI memories are stored under ~/.mnemosynth/ and never sent to external servers. The extension communicates with the Python backend via MCP over stdio.',
        color: '#22c55e',
    },
]

export default function Docs() {
    const [tab, setTab] = useState<DocTab>('pypi')
    const [expanded, setExpanded] = useState<number | null>(0)

    const sections = tab === 'pypi' ? pypiSections : extensionSections

    return (
        <section id="docs" style={{ padding: '140px 0 120px' }}>
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ textAlign: 'center', marginBottom: 56 }}
                >
                    <div className="section-label">Documentation</div>
                    <h2 className="section-title" style={{ maxWidth: 700, margin: '0 auto 20px' }}>
                        Complete Feature Reference
                    </h2>
                    <p className="section-subtitle" style={{ margin: '0 auto 32px' }}>
                        Everything you need to know about the Python package and VS Code extension.
                    </p>

                    {/* Tab switcher */}
                    <div style={{
                        display: 'inline-flex',
                        gap: 4,
                        padding: 4,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 14,
                    }}>
                        <button
                            onClick={() => { setTab('pypi'); setExpanded(0) }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '12px 24px',
                                borderRadius: 10,
                                border: 'none',
                                background: tab === 'pypi' ? 'rgba(52,211,153,0.12)' : 'transparent',
                                color: tab === 'pypi' ? '#34d399' : 'var(--text-muted)',
                                fontFamily: 'var(--font-sans)',
                                fontWeight: 600,
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                transition: 'all 0.25s',
                            }}
                        >
                            <Package size={16} />
                            PyPI Package
                            <span style={{
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 6,
                                background: tab === 'pypi' ? 'rgba(52,211,153,0.15)' : 'rgba(255,255,255,0.04)',
                                border: `1px solid ${tab === 'pypi' ? 'rgba(52,211,153,0.2)' : 'var(--border-subtle)'}`,
                            }}>
                                {pypiSections.length} features
                            </span>
                        </button>
                        <button
                            onClick={() => { setTab('extension'); setExpanded(0) }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '12px 24px',
                                borderRadius: 10,
                                border: 'none',
                                background: tab === 'extension' ? 'rgba(0,122,204,0.12)' : 'transparent',
                                color: tab === 'extension' ? '#007ACC' : 'var(--text-muted)',
                                fontFamily: 'var(--font-sans)',
                                fontWeight: 600,
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                transition: 'all 0.25s',
                            }}
                        >
                            <Code2 size={16} />
                            VS Code Extension
                            <span style={{
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 6,
                                background: tab === 'extension' ? 'rgba(0,122,204,0.15)' : 'rgba(255,255,255,0.04)',
                                border: `1px solid ${tab === 'extension' ? 'rgba(0,122,204,0.2)' : 'var(--border-subtle)'}`,
                            }}>
                                {extensionSections.length} features
                            </span>
                        </button>
                    </div>
                </motion.div>

                {/* External link banner */}
                <motion.a
                    href={tab === 'pypi' ? PYPI_URL : MARKETPLACE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        padding: '14px 24px',
                        background: tab === 'pypi'
                            ? 'linear-gradient(135deg, rgba(52,211,153,0.08), rgba(99,102,241,0.08))'
                            : 'linear-gradient(135deg, rgba(0,122,204,0.08), rgba(139,92,246,0.08))',
                        border: `1px solid ${tab === 'pypi' ? 'rgba(52,211,153,0.15)' : 'rgba(0,122,204,0.15)'}`,
                        borderRadius: 14,
                        marginBottom: 32,
                        textDecoration: 'none',
                        color: tab === 'pypi' ? '#34d399' : '#007ACC',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        transition: 'all 0.3s',
                    }}
                >
                    {tab === 'pypi' ? (
                        <>
                            <Package size={18} />
                            View on PyPI — pypi.org/project/mnemosynth
                            <ExternalLink size={14} />
                        </>
                    ) : (
                        <>
                            <Code2 size={18} />
                            Install from VS Code Marketplace
                            <ExternalLink size={14} />
                        </>
                    )}
                </motion.a>

                {/* Accordion sections */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tab}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        style={{ maxWidth: 860, margin: '0 auto' }}
                    >
                        {sections.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.04 }}
                                style={{
                                    marginBottom: 8,
                                    borderRadius: 14,
                                    border: `1px solid ${expanded === i ? s.color + '25' : 'var(--border-subtle)'}`,
                                    background: expanded === i ? `${s.color}04` : 'var(--bg-card)',
                                    overflow: 'hidden',
                                    transition: 'all 0.3s',
                                }}
                            >
                                <button
                                    onClick={() => setExpanded(expanded === i ? null : i)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 14,
                                        width: '100%',
                                        padding: '18px 22px',
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--text-primary)',
                                        fontFamily: 'var(--font-sans)',
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 0.25s',
                                    }}
                                >
                                    <div style={{
                                        width: 38,
                                        height: 38,
                                        borderRadius: 10,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: `${s.color}10`,
                                        border: `1px solid ${s.color}20`,
                                        color: s.color,
                                        flexShrink: 0,
                                    }}>
                                        {s.icon}
                                    </div>
                                    <span style={{ flex: 1 }}>{s.title}</span>
                                    <motion.span
                                        animate={{ rotate: expanded === i ? 180 : 0 }}
                                        transition={{ duration: 0.25 }}
                                        style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}
                                    >
                                        ▼
                                    </motion.span>
                                </button>

                                <AnimatePresence>
                                    {expanded === i && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            <div style={{ padding: '0 22px 20px', paddingLeft: 74 }}>
                                                <p style={{
                                                    color: 'var(--text-secondary)',
                                                    fontSize: '0.86rem',
                                                    lineHeight: 1.7,
                                                    marginBottom: s.code ? 16 : 0,
                                                }}>
                                                    {s.content}
                                                </p>
                                                {s.code && (
                                                    <div className="terminal-window" style={{ margin: 0 }}>
                                                        <div className="terminal-header">
                                                            <div className="terminal-dot red" />
                                                            <div className="terminal-dot yellow" />
                                                            <div className="terminal-dot green" />
                                                            <span style={{
                                                                marginLeft: 12,
                                                                fontSize: '0.7rem',
                                                                color: 'var(--text-muted)',
                                                                fontFamily: 'var(--font-mono)',
                                                            }}>
                                                                {s.title.toLowerCase().replace(/ /g, '_')}.py
                                                            </span>
                                                        </div>
                                                        <pre className="terminal-body" style={{
                                                            margin: 0,
                                                            padding: '16px 20px',
                                                            fontSize: '0.78rem',
                                                            lineHeight: 1.7,
                                                        }}>
                                                            <code dangerouslySetInnerHTML={{ __html: s.code }} />
                                                        </pre>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </motion.div>
                </AnimatePresence>

                {/* GitHub CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ textAlign: 'center', marginTop: 48 }}
                >
                    <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '14px 28px',
                        }}
                    >
                        View Source on GitHub
                        <ExternalLink size={14} />
                    </a>
                </motion.div>
            </div>
        </section>
    )
}
