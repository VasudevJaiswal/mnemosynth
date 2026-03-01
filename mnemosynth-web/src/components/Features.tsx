import { motion } from 'framer-motion'
import {
  Brain, Shield, Moon, Zap, Search, GitBranch,
  Fingerprint, Heart, Database, AlertTriangle, Cpu, FileText,
  Plug, Link2, Radio, BarChart3
} from 'lucide-react'

const features = [
  {
    icon: <Brain size={24} />,
    title: 'Three Memory Types',
    desc: 'Episodic events, semantic facts with knowledge graph, procedural tools/schemas — mirrors human cognitive architecture.',
    color: '#8b5cf6',
    tag: 'Core',
    span: 'col2',
  },
  {
    icon: <AlertTriangle size={24} />,
    title: 'Contradiction Detection',
    desc: 'DeBERTa-v3-small NLI model catches conflicting facts in real-time before they corrupt your knowledge base.',
    color: '#ef4444',
    tag: 'NLI Engine',
    metric: '99.2% accuracy',
  },
  {
    icon: <Moon size={24} />,
    title: 'Dream Consolidation',
    desc: 'HDBSCAN clusters episodic memories, auto-promotes dense patterns to semantic facts, decays stale data.',
    color: '#06b6d4',
    tag: 'Active',
  },
  {
    icon: <Shield size={24} />,
    title: 'Memory Immune System',
    desc: 'Quarantines prompt injections, rate-limits writes, prevents hallucination accumulation.',
    color: '#10b981',
    tag: 'Sentinel',
  },
  {
    icon: <Search size={24} />,
    title: 'Memory Digest Engine',
    desc: 'Compresses relevant memories into a <150 token XML block — injected directly into LLM context window.',
    color: '#14b8a6',
    tag: 'Optimized',
    metric: '<150 tokens',
  },
  {
    icon: <Heart size={24} />,
    title: 'Emotional Memory',
    desc: 'DistilBERT sentiment scoring. High-emotion memories get a 20% retrieval boost — just like real brains.',
    color: '#ec4899',
    tag: 'Cognitive',
  },
  {
    icon: <Plug size={24} />,
    title: 'Agentic Adapters',
    desc: 'Drop-in integrations for CrewAI, LangChain, AutoGen, PydanticAI, OpenAI Agents SDK, and cross-agent memory bus.',
    color: '#f97316',
    tag: '6 Frameworks',
    span: 'col2',
  },
  {
    icon: <Link2 size={24} />,
    title: 'Causal Memory Chains',
    desc: 'Record Decision → Reason → Outcome DAGs. Search past decisions by topic and inject causal context into LLM prompts.',
    color: '#a855f7',
    tag: 'DAGs',
  },
  {
    icon: <Radio size={24} />,
    title: 'Agent-to-Agent Protocol',
    desc: 'A2A memory sharing with visibility controls, agent registration, heartbeats, and structured request/response.',
    color: '#6366f1',
    tag: 'A2A',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'OpenTelemetry Tracing',
    desc: 'Full observability — traced operations, p99 latency histograms, operation counters. Works with or without OTel SDK.',
    color: '#0ea5e9',
    tag: 'Observability',
  },
  {
    icon: <Database size={24} />,
    title: 'Production Scale',
    desc: 'Swap to Qdrant (vector), FalkorDB (graph), or PostgreSQL (SQL) when you outgrow the embedded stores.',
    color: '#3b82f6',
    tag: 'Enterprise',
    span: 'col2',
  },
  {
    icon: <Zap size={24} />,
    title: 'Confidence Decay',
    desc: 'Ebbinghaus forgetting curve. Memories naturally decay without access. Retrieved memories gain strength.',
    color: '#fbbf24',
    tag: 'Adaptive',
  },
  {
    icon: <Fingerprint size={24} />,
    title: 'Memory Provenance',
    desc: 'Full audit trail: who said what, when, evidence chain, what it supersedes. Git blame for AI thinking.',
    color: '#f59e0b',
    tag: 'Traceable',
  },
  {
    icon: <Cpu size={24} />,
    title: 'Universal MCP Server',
    desc: 'Works natively with Claude Desktop, Cursor, Windsurf, VS Code — any MCP-compatible client.',
    color: '#6366f1',
    tag: '8 Tools',
  },
  {
    icon: <GitBranch size={24} />,
    title: 'Knowledge Graph',
    desc: 'NetworkX + SQLite embedded graph. Entities, relationships, corroboration edges — all queryable.',
    color: '#22d3ee',
    tag: 'GraphDB',
  },
  {
    icon: <FileText size={24} />,
    title: 'CLI + Python API',
    desc: 'mnemosynth serve | inspect | dream | stats | export. Full Python import API for custom agents.',
    color: '#fb923c',
    tag: 'Developer',
  },
]

const containerVariant = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}
const itemVariant = {
  hidden: { opacity: 0, y: 25, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
}

export default function Features() {
  return (
    <section id="features" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <div className="section-label">Capabilities</div>
          <h2 className="section-title" style={{ maxWidth: 650, margin: '0 auto 20px' }}>
            Cognitive Memory Architecture
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Not another vector store. MNEMOSYNTH implements cognitive science principles —
            three memory systems, belief revision, and sleep-inspired consolidation.
          </p>
        </motion.div>

        {/* Bento grid */}
        <motion.div
          className="bento-grid"
          variants={containerVariant}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}
        >
          {features.map((f, i) => (
            <motion.div
              key={i}
              variants={itemVariant}
              className="bento-card"
              style={{
                gridColumn: f.span === 'col2' ? 'span 2' : 'span 1',
                padding: '28px 28px 24px',
                cursor: 'default',
                overflow: 'hidden',
              }}
            >
              {/* Top row: icon + tag */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${f.color}10`,
                  border: `1px solid ${f.color}20`,
                  color: f.color,
                }}>
                  {f.icon}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {f.metric && (
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      color: f.color,
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: `${f.color}0a`,
                      border: `1px solid ${f.color}18`,
                    }}>
                      {f.metric}
                    </span>
                  )}
                  <span style={{
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)',
                  }}>
                    {f.tag}
                  </span>
                </div>
              </div>

              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.1rem',
                fontWeight: 600,
                marginBottom: 8,
                letterSpacing: '-0.01em',
              }}>
                {f.title}
              </h3>
              <p style={{
                color: 'var(--text-secondary)',
                fontSize: '0.88rem',
                lineHeight: 1.65,
              }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
