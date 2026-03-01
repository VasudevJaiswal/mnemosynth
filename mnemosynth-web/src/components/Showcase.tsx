import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Database, GitBranch, Shield, Moon, Zap, Terminal, Cpu } from 'lucide-react'

/* ===== Animated counter ===== */
function Counter({ target, decimals = 0, suffix = '' }: { target: number; decimals?: number; suffix?: string }) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const steps = 50
        const inc = target / steps
        let cur = 0
        const iv = setInterval(() => {
          cur += inc
          if (cur >= target) { setVal(target); clearInterval(iv) }
          else setVal(cur)
        }, 40)
      }
    }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [target])

  return <span ref={ref}>{decimals ? val.toFixed(decimals) : Math.floor(val).toLocaleString()}{suffix}</span>
}

const mcpTools = [
  { name: 'remember', desc: 'Store a new memory (auto-classified)', icon: <Database size={16} />, color: '#8b5cf6' },
  { name: 'recall', desc: 'Semantic search across all memory types', icon: <Activity size={16} />, color: '#3b82f6' },
  { name: 'digest', desc: 'Compressed context for LLM injection', icon: <Zap size={16} />, color: '#06b6d4' },
  { name: 'dream', desc: 'Run consolidation + contradiction scan', icon: <Moon size={16} />, color: '#6366f1' },
  { name: 'graph_query', desc: 'Query the knowledge graph directly', icon: <GitBranch size={16} />, color: '#10b981' },
  { name: 'forget', desc: 'Remove or quarantine a memory', icon: <Shield size={16} />, color: '#ef4444' },
  { name: 'stats', desc: 'Memory store statistics + health', icon: <Cpu size={16} />, color: '#f59e0b' },
  { name: 'inspect', desc: 'View memory details with provenance', icon: <Terminal size={16} />, color: '#ec4899' },
]

export default function Showcase() {
  return (
    <section id="showcase" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 72 }}
        >
          <div className="section-label">Live System</div>
          <h2 className="section-title" style={{ maxWidth: 650, margin: '0 auto 20px' }}>
            Built, Tested, Shipping
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Not a roadmap — these capabilities are live today. Eight MCP tools, 
            cognitive memory architecture, and zero configuration.
          </p>
        </motion.div>

        {/* Live metrics dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 12,
            marginBottom: 64,
          }}
          className="bento-grid showcase-metrics"
        >
          <style>{`@media (min-width: 640px) { .showcase-metrics { grid-template-columns: repeat(4, 1fr) !important; gap: 16px !important; } }`}</style>
          {[
            { label: 'MCP Tools', value: 8, suffix: '', color: '#8b5cf6', icon: <Terminal size={18} /> },
            { label: 'NLI Accuracy', value: 99.2, suffix: '%', decimals: 1, color: '#ef4444', icon: <Shield size={18} /> },
            { label: 'Digest Size', value: 150, suffix: ' tok', color: '#06b6d4', icon: <Zap size={18} />, prefix: '<' },
            { label: 'Dependencies', value: 0, suffix: '', color: '#10b981', icon: <Database size={18} />, display: 'Zero' },
          ].map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bento-card"
              style={{ padding: '24px 20px', textAlign: 'center' }}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `${m.color}10`,
                border: `1px solid ${m.color}18`,
                color: m.color,
                margin: '0 auto 14px',
              }}>
                {m.icon}
              </div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: m.color,
                marginBottom: 4,
              }}>
                {m.prefix || ''}{m.display || <Counter target={m.value} decimals={m.decimals} suffix={m.suffix} />}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}>
                {m.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* 8 MCP Tools */}
        <div style={{ marginBottom: 16 }}>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.3rem',
            fontWeight: 600,
            textAlign: 'center',
            marginBottom: 8,
          }}>
            8 MCP Tools — All Active
          </h3>
          <p style={{
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-tertiary)',
            marginBottom: 32,
          }}>
            Every tool registered and available via MCP protocol
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 10,
            maxWidth: 900,
            margin: '0 auto',
          }}
        >
          {mcpTools.map((tool, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 18px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 12,
                transition: 'all 0.25s',
                cursor: 'default',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = tool.color + '30'
                e.currentTarget.style.background = tool.color + '06'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border-subtle)'
                e.currentTarget.style.background = 'var(--bg-card)'
              }}
            >
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `${tool.color}10`,
                color: tool.color,
                flexShrink: 0,
              }}>
                {tool.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}>
                  {tool.name}()
                </div>
                <div style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {tool.desc}
                </div>
              </div>
              <div className="status-live" style={{ flexShrink: 0 }}>
                <span className="status-dot" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Technology stack */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            marginTop: 64,
            padding: '20px 18px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 16,
            maxWidth: 900,
            margin: '48px auto 0',
          }}
        >
          <style>{`@media (min-width: 640px) { .tech-stack-box { padding: 28px 32px !important; border-radius: 20px !important; margin-top: 64px !important; } }`}</style>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
            marginBottom: 16,
          }}>
            Technology Stack
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              'Python 3.10+', 'SQLite', 'LanceDB', 'NetworkX',
              'DeBERTa-v3-small', 'DistilBERT', 'HDBSCAN', 'sentence-transformers',
              'MCP Python SDK', 'Click (CLI)', 'PyYAML', 'NumPy',
            ].map((tech, i) => (
              <span key={i} style={{
                padding: '6px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                fontWeight: 500,
              }}>
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
