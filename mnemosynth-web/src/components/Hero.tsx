import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Copy, Check } from 'lucide-react'

/* ===== Terminal Scene Definitions ===== */
interface TermLine {
  prompt: string
  text: string
  delay: number
  color?: string
}

const terminalScenes: { id: string; label: string; lines: TermLine[] }[] = [
  {
    id: 'pip',
    label: 'pip install',
    lines: [
      { prompt: '$ ', text: 'pip install mnemosynth', delay: 40 },
      { prompt: '', text: 'Successfully installed mnemosynth-0.1.0', delay: 0, color: '#34d399' },
      { prompt: '$ ', text: 'mnemosynth serve', delay: 45 },
      { prompt: '', text: '🧠 MNEMOSYNTH v0.1.0 — MCP Server', delay: 0, color: '#a78bfa' },
      { prompt: '', text: '   Memory stores: episodic | semantic | procedural', delay: 0, color: '#71718a' },
      { prompt: '', text: '   Models: DeBERTa-v3 (NLI) + DistilBERT (sentiment)', delay: 0, color: '#71718a' },
      { prompt: '', text: '   Transport: stdio | Ready for connections', delay: 0, color: '#34d399' },
    ],
  },
  {
    id: 'stats',
    label: 'mnemosynth stats',
    lines: [
      { prompt: '$ ', text: 'mnemosynth stats', delay: 40 },
      { prompt: '', text: '┌──────────────────────────────────┐', delay: 0, color: '#52526b' },
      { prompt: '', text: '│  Memories: 1,247    Facts: 389   │', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '│  Relations: 892     Conf: 0.94   │', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '│  Contradictions: 0  Dreams: 12   │', delay: 0, color: '#34d399' },
      { prompt: '', text: '└──────────────────────────────────┘', delay: 0, color: '#52526b' },
      { prompt: '', text: '', delay: 200 },
      { prompt: '$ ', text: 'mnemosynth dream --verbose', delay: 40 },
      { prompt: '', text: '🌙 Dream consolidation started...', delay: 0, color: '#818cf8' },
      { prompt: '', text: '   Clusters found: 23', delay: 0, color: '#71718a' },
      { prompt: '', text: '   Promoted to semantic: 8 facts', delay: 0, color: '#34d399' },
      { prompt: '', text: '   Contradictions resolved: 0', delay: 0, color: '#34d399' },
      { prompt: '', text: '   Decayed: 4 stale memories', delay: 0, color: '#f59e0b' },
    ],
  },
  {
    id: 'mcp',
    label: 'MCP Config',
    lines: [
      { prompt: '$ ', text: 'cat claude_desktop_config.json', delay: 40 },
      { prompt: '', text: '{', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '  "mcpServers": {', delay: 0, color: '#a5d6ff' },
      { prompt: '', text: '    "mnemosynth": {', delay: 0, color: '#a5d6ff' },
      { prompt: '', text: '      "command": "mnemosynth",', delay: 0, color: '#a5d6ff' },
      { prompt: '', text: '      "args": ["serve"]', delay: 0, color: '#a5d6ff' },
      { prompt: '', text: '    }', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '  }', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '}', delay: 0, color: '#e6edf3' },
      { prompt: '', text: '', delay: 200 },
      { prompt: '', text: '✔ MCP server configured for Claude Desktop', delay: 0, color: '#34d399' },
      { prompt: '', text: '✔ Also works with Cursor, Windsurf, VS Code', delay: 0, color: '#34d399' },
    ],
  },
  {
    id: 'vscode',
    label: 'VS Code',
    lines: [
      { prompt: '$ ', text: 'code --install-extension Vasudev-Jaiswal.mnemosynth', delay: 35 },
      { prompt: '', text: 'Installing extensions...', delay: 0, color: '#71718a' },
      { prompt: '', text: '✔ Extension installed successfully', delay: 0, color: '#34d399' },
      { prompt: '', text: '', delay: 200 },
      { prompt: '', text: 'Extension Features:', delay: 0, color: '#a78bfa' },
      { prompt: '', text: '  ✓ Sidebar TreeView — browse by type', delay: 0, color: '#34d399' },
      { prompt: '', text: '  ✓ Cmd+Shift+M — semantic search', delay: 0, color: '#34d399' },
      { prompt: '', text: '  ✓ Status Bar — "🧠 1,247 memories"', delay: 0, color: '#34d399' },
      { prompt: '', text: '  ✓ 3D Knowledge Graph panel', delay: 0, color: '#34d399' },
      { prompt: '', text: '  ✓ Right-click "Remember This"', delay: 0, color: '#34d399' },
      { prompt: '', text: '  ✓ Memory Timeline + Dream Runner', delay: 0, color: '#34d399' },
    ],
  },
]

/* ===== Typing Terminal with Scene Support ===== */
function TypingTerminal({ scene, onComplete }: { scene: TermLine[]; onComplete: () => void }) {
  const [lines, setLines] = useState<{ text: string; color?: string }[]>([])
  const [currentLine, setCurrentLine] = useState(0)
  const [currentChar, setCurrentChar] = useState(0)
  const [isTyping, setIsTyping] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const completeCalled = useRef(false)

  useEffect(() => {
    setLines([])
    setCurrentLine(0)
    setCurrentChar(0)
    setIsTyping(true)
    completeCalled.current = false
  }, [scene])

  useEffect(() => {
    if (currentLine >= scene.length) {
      setIsTyping(false)
      if (!completeCalled.current) {
        completeCalled.current = true
        onComplete()
      }
      return
    }

    const line = scene[currentLine]
    const fullText = line.prompt + line.text

    if (line.delay === 0) {
      setLines(prev => [...prev, { text: fullText, color: line.color }])
      setCurrentLine(prev => prev + 1)
      setCurrentChar(0)
      return
    }

    if (fullText.length === 0) {
      // Empty line with delay = pause
      const timeout = setTimeout(() => {
        setLines(prev => [...prev, { text: '', color: undefined }])
        setCurrentLine(prev => prev + 1)
        setCurrentChar(0)
      }, line.delay)
      return () => clearTimeout(timeout)
    }

    if (currentChar < fullText.length) {
      const timeout = setTimeout(() => {
        setCurrentChar(prev => prev + 1)
      }, line.delay + Math.random() * 20)
      return () => clearTimeout(timeout)
    } else {
      setLines(prev => [...prev, { text: fullText, color: line.color }])
      setCurrentLine(prev => prev + 1)
      setCurrentChar(0)
    }
  }, [currentLine, currentChar, scene, onComplete])

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [lines, currentChar])

  const currentLineData = currentLine < scene.length ? scene[currentLine] : null
  const currentFullText = currentLineData ? currentLineData.prompt + currentLineData.text : ''

  return (
    <div
      ref={containerRef}
      className="terminal-body"
      style={{ height: 280, overflow: 'auto', fontSize: '0.78rem', lineHeight: 1.65 }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ color: l.color || '#e6edf3', minHeight: l.text ? undefined : 12 }}>
          {l.text.startsWith('$ ') ? (
            <>
              <span style={{ color: '#34d399' }}>$ </span>
              <span>{l.text.slice(2)}</span>
            </>
          ) : l.text}
        </div>
      ))}
      {isTyping && currentLineData && currentLineData.delay > 0 && currentFullText.length > 0 && (
        <div style={{ color: '#e6edf3' }}>
          {currentFullText.slice(0, currentChar).startsWith('$ ') ? (
            <>
              <span style={{ color: '#34d399' }}>$ </span>
              <span>{currentFullText.slice(2, currentChar)}</span>
            </>
          ) : currentFullText.slice(0, currentChar)}
          <span className="typing-cursor" />
        </div>
      )}
      {!isTyping && (
        <div style={{ color: '#e6edf3' }}>
          <span className="typing-cursor" />
        </div>
      )}
    </div>
  )
}

/* ===== Cycling Terminal Container ===== */
function CyclingTerminal() {
  const [sceneIndex, setSceneIndex] = useState(0)
  const [sceneKey, setSceneKey] = useState(0)
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current)
      autoAdvanceRef.current = null
    }
  }, [])

  const handleSceneComplete = useCallback(() => {
    clearAutoAdvance()
    autoAdvanceRef.current = setTimeout(() => {
      setSceneIndex(prev => (prev + 1) % terminalScenes.length)
      setSceneKey(prev => prev + 1)
    }, 4000)
  }, [clearAutoAdvance])

  const selectScene = useCallback((idx: number) => {
    clearAutoAdvance()
    setSceneIndex(idx)
    setSceneKey(prev => prev + 1)
  }, [clearAutoAdvance])

  useEffect(() => {
    return () => clearAutoAdvance()
  }, [clearAutoAdvance])

  return (
    <div style={{ width: '100%' }}>
      <div className="terminal-window" style={{ width: '100%' }}>
        <div className="terminal-header">
          <div className="terminal-dot red" />
          <div className="terminal-dot yellow" />
          <div className="terminal-dot green" />
          <span style={{
            marginLeft: 'auto',
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.05em',
          }}>
            mnemosynth
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <TypingTerminal
              scene={terminalScenes[sceneIndex].lines}
              onComplete={handleSceneComplete}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Scene indicators */}
      <div className="scene-indicators">
        {terminalScenes.map((s, i) => (
          <button
            key={s.id}
            className={`scene-dot ${i === sceneIndex ? 'active' : ''}`}
            onClick={() => selectScene(i)}
            aria-label={s.label}
          />
        ))}
      </div>
      <div className="scene-label">
        {terminalScenes[sceneIndex].label}
      </div>
    </div>
  )
}

/* ===== Animated counter ===== */
function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const duration = 2000
          const steps = 60
          const increment = target / steps
          let current = 0
          const interval = setInterval(() => {
            current += increment
            if (current >= target) {
              setCount(target)
              clearInterval(interval)
            } else {
              setCount(Math.floor(current))
            }
          }, duration / steps)
        }
      },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target])

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

export default function Hero() {
  const [copied, setCopied] = useState(false)

  return (
    <section style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      paddingTop: 72,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Hero-specific glow */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 900,
        height: 900,
        background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, rgba(6,182,212,0.03) 40%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="container hero-grid">
        {/* Left content */}
        <div>
          {/* Version badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ marginBottom: 28 }}
          >
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 16px',
              borderRadius: 100,
              background: 'rgba(139, 92, 246, 0.06)',
              border: '1px solid rgba(139, 92, 246, 0.12)',
              backdropFilter: 'blur(8px)',
            }}>
              <div className="status-live">
                <span className="status-dot" />
                <span>v0.1.0 LIVE</span>
              </div>
              <div style={{ width: 1, height: 14, background: 'var(--border-subtle)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                Open Source · Apache 2.0
              </span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.2rem, 6vw, 4.5rem)',
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: '-0.04em',
              marginBottom: 24,
            }}
          >
            Persistent Memory
            <br />
            <span style={{
              background: 'var(--gradient-hero)',
              backgroundSize: '200% 200%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'gradientShift 6s ease infinite',
            }}>
              for AI Systems
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              fontSize: 'clamp(0.95rem, 1.8vw, 1.18rem)',
              color: 'var(--text-secondary)',
              maxWidth: 520,
              lineHeight: 1.75,
              marginBottom: 36,
            }}
          >
            Three cognitive memory types. NLI-verified contradiction detection.
            Dream consolidation. Works with <strong style={{ color: 'var(--text-primary)' }}>any LLM, any agent, any workflow</strong>.
            Zero infrastructure.
          </motion.p>

          {/* CTA row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
            style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 40 }}
          >
            <a href="#setup" className="btn btn-primary" style={{ padding: '14px 28px' }}>
              Get Started <ArrowRight size={16} />
            </a>
            <a href="#features" className="btn btn-secondary">
              Explore Features
            </a>
          </motion.div>

          {/* Install command */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            onClick={() => {
              navigator.clipboard.writeText('pip install mnemosynth')
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(10,10,18,0.8)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 12,
              padding: '12px 20px',
              cursor: 'pointer',
              transition: 'border-color 0.3s',
              marginBottom: 48,
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
          >
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--accent-green)' }}>$ </span>
              <span style={{ color: '#e6edf3' }}>pip install mnemosynth</span>
            </span>
            {copied ? (
              <Check size={14} style={{ color: 'var(--accent-green)' }} />
            ) : (
              <Copy size={14} style={{ color: 'var(--text-muted)' }} />
            )}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            style={{ display: 'flex', gap: '24px 40px', flexWrap: 'wrap' }}
          >
            {[
              { value: 8, suffix: '', label: 'MCP Tools' },
              { value: 3, suffix: '', label: 'Memory Types' },
              { value: 6, suffix: '+', label: 'Frameworks' },
              { value: 0, suffix: '', label: 'Infrastructure', display: 'Zero' },
            ].map((s, i) => (
              <div key={i}>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  background: 'var(--gradient-primary)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  {s.display || <AnimatedNumber target={s.value} suffix={s.suffix} />}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: Cycling Terminal */}
        <motion.div
          className="hero-terminal-wrap"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ maxWidth: 520, width: '100%' }}
        >
          <CyclingTerminal />
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 120,
        background: 'linear-gradient(transparent, var(--bg-primary))',
        pointerEvents: 'none',
      }} />
    </section>
  )
}
