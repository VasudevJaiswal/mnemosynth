import { motion } from 'framer-motion'
import { useState } from 'react'

const layers = [
  {
    id: 'client',
    label: 'CLIENT LAYER',
    color: '#8b5cf6',
    items: ['Claude Desktop', 'Cursor', 'Windsurf', 'VS Code', 'Custom Agents'],
    desc: 'Any MCP-compatible client or direct Python import',
  },
  {
    id: 'protocol',
    label: 'TRANSPORT',
    color: '#6366f1',
    items: ['MCP Protocol (stdio)', 'Python API (import)'],
    desc: 'Zero-config stdio transport or direct library calls',
  },
  {
    id: 'server',
    label: 'MCP SERVER',
    color: '#3b82f6',
    items: ['Memory Router', 'Digest Engine (<150 tok)', 'Fact Extractor (LLM)', 'Belief Revision'],
    desc: '8 tools exposed via Model Context Protocol',
  },
  {
    id: 'stores',
    label: 'MEMORY STORES',
    color: '#06b6d4',
    items: [
      'Episodic → LanceDB Vectors',
      'Semantic → NetworkX + SQLite',
      'Procedural → JSON/YAML Registry',
    ],
    desc: 'Three cognitive memory types with specialized backends',
  },
  {
    id: 'services',
    label: 'BACKGROUND ENGINES',
    color: '#10b981',
    items: ['Dream Mode (HDBSCAN)', 'Contradiction (DeBERTa)', 'Confidence Decay', 'Immune System', 'Sentiment (DistilBERT)'],
    desc: 'Autonomous background services that maintain memory health',
  },
  {
    id: 'storage',
    label: 'STORAGE',
    color: '#34d399',
    items: ['~/.mnemosynth/', 'memory.db (SQLite)', 'vectors/ (LanceDB)', 'config.yaml'],
    desc: 'Everything in one portable folder, zero external dependencies',
  },
]

export default function Architecture() {
  const [activeLayer, setActiveLayer] = useState<string | null>(null)

  return (
    <section id="architecture" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 72 }}
        >
          <div className="section-label">Architecture</div>
          <h2 className="section-title" style={{ maxWidth: 650, margin: '0 auto 20px' }}>
            How It All Connects
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            From client to storage — a six-layer architecture designed for
            zero-configuration deployment with cognitive-grade memory processing.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            maxWidth: 880,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {layers.map((layer, i) => {
            const isActive = activeLayer === layer.id
            return (
              <motion.div
                key={layer.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                onMouseEnter={() => setActiveLayer(layer.id)}
                onMouseLeave={() => setActiveLayer(null)}
                style={{
                  background: isActive ? `${layer.color}08` : 'var(--bg-card)',
                  border: `1px solid ${isActive ? layer.color + '30' : 'var(--border-subtle)'}`,
                  borderRadius: i === 0 ? '20px 20px 4px 4px' : i === layers.length - 1 ? '4px 4px 20px 20px' : 4,
                  padding: '20px 28px',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Glow bar on left */}
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: isActive ? 3 : 0,
                  background: layer.color,
                  transition: 'width 0.3s',
                  boxShadow: isActive ? `0 0 20px ${layer.color}40` : 'none',
                }} />

                <div className="arch-layer-inner" style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  flexDirection: 'column',
                }}>
                  <style>{`@media (min-width: 640px) { .arch-layer-inner { flex-direction: row !important; } }`}</style>
                  {/* Layer label */}
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: isActive ? layer.color : 'var(--text-muted)',
                    minWidth: 120,
                    paddingTop: 2,
                    transition: 'color 0.3s',
                    flexShrink: 0,
                  }}>
                    {layer.label}
                  </div>

                  {/* Items */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: isActive ? 10 : 0,
                    }}>
                      {layer.items.map((item, j) => (
                        <span key={j} style={{
                          padding: '5px 12px',
                          borderRadius: 8,
                          background: isActive ? `${layer.color}12` : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isActive ? layer.color + '20' : 'var(--border-subtle)'}`,
                          fontSize: '0.8rem',
                          fontWeight: 500,
                          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                          transition: 'all 0.3s',
                        }}>
                          {item}
                        </span>
                      ))}
                    </div>
                    {isActive && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-tertiary)',
                          lineHeight: 1.5,
                        }}
                      >
                        {layer.desc}
                      </motion.p>
                    )}
                  </div>

                  {/* Connector arrow */}
                  {i < layers.length - 1 && (
                    <div style={{
                      position: 'absolute',
                      bottom: -12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 2,
                      color: isActive ? layer.color : 'var(--text-muted)',
                      fontSize: '0.7rem',
                      opacity: 0.5,
                    }}>
                      ▼
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Data path */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{
            maxWidth: 880,
            margin: '24px auto 0',
            padding: '14px 20px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 12,
            textAlign: 'center',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            lineHeight: 1.7,
            wordBreak: 'break-word',
          }}
        >
          Data flow: Client → MCP Server → Router → Stores → Background Engines → Stores → Digest → Client
        </motion.div>
      </div>
    </section>
  )
}
