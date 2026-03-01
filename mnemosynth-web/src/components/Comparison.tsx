import { motion } from 'framer-motion'
import { Check, X, Minus } from 'lucide-react'

const features = [
  'pip install & works instantly',
  'Three memory types (cognitive)',
  'Knowledge graph (embedded)',
  'Contradiction detection (NLI)',
  'Confidence decay (Ebbinghaus)',
  'Dream consolidation (HDBSCAN)',
  'Memory provenance (audit trail)',
  'MCP server (8 tools)',
  'VS Code extension',
  'Zero infrastructure',
  'Emotional memory (sentiment)',
  'Memory immune system',
  'Any agent framework support',
  'Cross-agent shared memory',
]

type V = 'y' | 'n' | 'p'

const competitors: { name: string; highlight?: boolean; values: V[] }[] = [
  { name: 'Mem0', values: ['y', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'y', 'n', 'n', 'n', 'n'] },
  { name: 'Letta', values: ['n', 'p', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'p', 'n'] },
  { name: 'Zep', values: ['n', 'p', 'y', 'p', 'n', 'n', 'p', 'y', 'n', 'n', 'n', 'n', 'n', 'n'] },
  { name: 'LangMem', values: ['y', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'y', 'n', 'n', 'n', 'n'] },
  { name: 'MNEMOSYNTH', highlight: true, values: ['y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y'] },
]

function Cell({ val, highlight }: { val: V; highlight: boolean }) {
  if (val === 'y') return (
    <div style={{
      width: 26, height: 26, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: highlight ? 'rgba(139,92,246,0.12)' : 'rgba(52,211,153,0.08)',
      color: highlight ? '#a78bfa' : '#34d399',
    }}>
      <Check size={14} strokeWidth={3} />
    </div>
  )
  if (val === 'p') return (
    <div style={{
      width: 26, height: 26, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(245,158,11,0.08)', color: '#f59e0b',
    }}>
      <Minus size={14} strokeWidth={3} />
    </div>
  )
  return (
    <div style={{
      width: 26, height: 26, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(255,255,255,0.02)', color: '#52526b',
    }}>
      <X size={12} strokeWidth={2.5} />
    </div>
  )
}

export default function Comparison() {
  return (
    <section id="comparison" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 72 }}
        >
          <div className="section-label">Comparison</div>
          <h2 className="section-title" style={{ maxWidth: 600, margin: '0 auto 20px' }}>
            Feature-by-Feature
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            How MNEMOSYNTH compares to every other AI memory solution on the market.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ overflowX: 'auto', borderRadius: 20, WebkitOverflowScrolling: 'touch' }}
          className="comparison-scroll"
        >
          <style>{`@media (max-width: 768px) { .comparison-scroll { margin: 0 -16px; padding: 0 16px; border-radius: 0 !important; } }`}</style>
          <table style={{
            width: '100%',
            minWidth: 720,
            borderCollapse: 'separate',
            borderSpacing: 0,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 20,
            overflow: 'hidden',
            fontSize: '0.84rem',
          }}>
            <thead>
              <tr>
                <th style={{
                  textAlign: 'left',
                  padding: '16px 22px',
                  background: 'rgba(255,255,255,0.015)',
                  borderBottom: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}>
                  Feature
                </th>
                {competitors.map((c, i) => (
                  <th key={i} style={{
                    textAlign: 'center',
                    padding: '16px 14px',
                    background: c.highlight ? 'rgba(139,92,246,0.05)' : 'rgba(255,255,255,0.015)',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    color: c.highlight ? 'var(--accent-purple)' : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    fontFamily: c.highlight ? 'var(--font-display)' : 'var(--font-sans)',
                    letterSpacing: c.highlight ? '0.02em' : 'normal',
                  }}>
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((feat, fi) => (
                <tr key={fi}>
                  <td style={{
                    padding: '13px 22px',
                    borderBottom: fi < features.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    color: 'var(--text-secondary)',
                    fontWeight: 500,
                  }}>
                    {feat}
                  </td>
                  {competitors.map((c, ci) => (
                    <td key={ci} style={{
                      textAlign: 'center',
                      padding: '13px 14px',
                      borderBottom: fi < features.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                      background: c.highlight ? 'rgba(139,92,246,0.03)' : 'transparent',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <Cell val={c.values[fi]} highlight={!!c.highlight} />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Bottom summary */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 40,
            marginTop: 32,
            flexWrap: 'wrap',
          }}
        >
          {[
            { icon: <Check size={12} strokeWidth={3} />, color: '#34d399', label: 'Full support' },
            { icon: <Minus size={12} strokeWidth={3} />, color: '#f59e0b', label: 'Partial' },
            { icon: <X size={10} strokeWidth={2.5} />, color: '#52526b', label: 'Not available' },
          ].map((l, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: `${l.color}15`, color: l.color,
              }}>
                {l.icon}
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{l.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
