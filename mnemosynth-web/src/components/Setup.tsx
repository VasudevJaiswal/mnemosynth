import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, Package, Plug, Code2, Copy, Check, ChevronRight } from 'lucide-react'

type Tab = 'pip' | 'mcp' | 'vscode' | 'python' | 'adapters'

const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: string }[] = [
  { id: 'pip', label: 'pip Install', icon: <Package size={16} />, badge: '30s' },
  { id: 'mcp', label: 'MCP Server', icon: <Plug size={16} /> },
  { id: 'vscode', label: 'VS Code', icon: <Code2 size={16} /> },
  { id: 'python', label: 'Python API', icon: <Terminal size={16} /> },
  { id: 'adapters', label: 'Adapters', icon: <Plug size={16} />, badge: 'NEW' },
]


import { useEffect, useRef } from 'react'

function AnimatedTerminal({ code, filename }: { code: string; filename: string }) {
  const [copied, setCopied] = useState(false)
  const [lines, setLines] = useState<string[]>([])
  const [typing, setTyping] = useState(true)
  const [replayKey, setReplayKey] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let idx = 0
    setLines([])
    setTyping(true)
    const rawLines = code.split(/\n/)
    function typeNext() {
      if (idx >= rawLines.length) { setTyping(false); return }
      setLines(prev => [...prev, rawLines[idx]])
      idx++
      setTimeout(typeNext, 180 + Math.random() * 60)
    }
    typeNext()
    // Scroll to bottom as lines appear
    return () => { }
  }, [code, replayKey])

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [lines])

  const handleCopy = () => {
    navigator.clipboard.writeText(code.replace(/<[^>]*>/g, '').replace(/^[#$] /gm, ''))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="terminal-window" style={{ marginBottom: 16, position: 'relative', minHeight: 220 }}>
      <div className="terminal-header">
        <div className="terminal-dot red" />
        <div className="terminal-dot yellow" />
        <div className="terminal-dot green" />
        <span style={{
          marginLeft: 12,
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          flex: 1,
        }}>{filename}</span>
        <button
          onClick={handleCopy}
          style={{
            position: 'absolute',
            top: 10,
            right: 16,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 6,
            padding: '4px 8px',
            cursor: 'pointer',
            color: copied ? 'var(--accent-green)' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.68rem',
            fontFamily: 'var(--font-mono)',
            transition: 'all 0.2s',
            zIndex: 2,
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div ref={containerRef} className="terminal-body" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.75, padding: '20px 24px', minHeight: 160, maxHeight: 320, overflowY: 'auto' }}>
        {lines.map((l, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: l }} />
        ))}
        {typing && <span className="typing-cursor" />}
      </div>
      <button
        onClick={() => { setReplayKey(k => k + 1) }}
        style={{
          position: 'absolute',
          bottom: 10,
          right: 16,
          background: 'rgba(139,92,246,0.08)',
          border: '1px solid var(--border-accent)',
          borderRadius: 6,
          padding: '4px 12px',
          fontSize: '0.7rem',
          color: 'var(--accent-purple)',
          fontFamily: 'var(--font-mono)',
          cursor: 'pointer',
          zIndex: 2,
        }}
      >Replay</button>
    </div>
  )
}

function CodeBlock({ code, filename }: { code: string; filename: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code.replace(/<[^>]*>/g, '').replace(/^[#$] /gm, ''))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="terminal-window" style={{ marginBottom: 16, position: 'relative' }}>
      <div className="terminal-header">
        <div className="terminal-dot red" />
        <div className="terminal-dot yellow" />
        <div className="terminal-dot green" />
        <span style={{
          marginLeft: 12,
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          flex: 1,
        }}>{filename}</span>
        <button
          onClick={handleCopy}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 6,
            padding: '4px 8px',
            cursor: 'pointer',
            color: copied ? 'var(--accent-green)' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.68rem',
            fontFamily: 'var(--font-mono)',
            transition: 'all 0.2s',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="terminal-body" style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.75, padding: '20px 24px' }}>
        <code dangerouslySetInnerHTML={{ __html: code }} />
      </pre>
    </div>
  )
}

const content: Record<Tab, { title: string; desc: string; blocks: { file: string; code: string }[] }> = {
  pip: {
    title: 'Install & Launch',
    desc: 'One command installs everything — memory stores, MCP server, CLI tools, NLI models.',
    blocks: [
      {
        file: 'terminal',
        code: `<span style="color:#34d399">$</span> pip install mnemosynth

<span style="color:#71718a"># Verify</span>
<span style="color:#34d399">$</span> mnemosynth --version
<span style="color:#a78bfa">mnemosynth v0.1.0</span>

<span style="color:#71718a"># Start MCP server (stdio transport)</span>
<span style="color:#34d399">$</span> mnemosynth serve
<span style="color:#a78bfa">🧠 MNEMOSYNTH v0.1.0 ready</span>
<span style="color:#71718a">   Transport: stdio | 8 tools registered</span>

<span style="color:#71718a"># CLI tools</span>
<span style="color:#34d399">$</span> mnemosynth stats
<span style="color:#34d399">$</span> mnemosynth inspect
<span style="color:#34d399">$</span> mnemosynth dream --verbose
<span style="color:#34d399">$</span> mnemosynth export --format json`,
      },
    ],
  },
  mcp: {
    title: 'Connect MCP Client',
    desc: 'Add MNEMOSYNTH as a memory server in any MCP-compatible client.',
    blocks: [
      {
        file: 'claude_desktop_config.json',
        code: `{
  <span style="color:#a5d6ff">"mcpServers"</span>: {
    <span style="color:#a5d6ff">"mnemosynth"</span>: {
      <span style="color:#a5d6ff">"command"</span>: <span style="color:#a5d6ff">"mnemosynth"</span>,
      <span style="color:#a5d6ff">"args"</span>: [<span style="color:#a5d6ff">"serve"</span>],
      <span style="color:#a5d6ff">"env"</span>: {}
    }
  }
}`,
      },
      {
        file: '.cursor/mcp.json',
        code: `{
  <span style="color:#a5d6ff">"mcpServers"</span>: {
    <span style="color:#a5d6ff">"mnemosynth"</span>: {
      <span style="color:#a5d6ff">"command"</span>: <span style="color:#a5d6ff">"mnemosynth"</span>,
      <span style="color:#a5d6ff">"args"</span>: [<span style="color:#a5d6ff">"serve"</span>]
    }
  }
}`,
      },
      {
        file: '.vscode/mcp.json',
        code: `{
  <span style="color:#a5d6ff">"servers"</span>: {
    <span style="color:#a5d6ff">"mnemosynth"</span>: {
      <span style="color:#a5d6ff">"command"</span>: <span style="color:#a5d6ff">"mnemosynth"</span>,
      <span style="color:#a5d6ff">"args"</span>: [<span style="color:#a5d6ff">"serve"</span>]
    }
  }
}`,
      },
    ],
  },
  vscode: {
    title: 'VS Code Extension',
    desc: 'Visual memory browser, 3D knowledge graph, inline tools — all inside VS Code.',
    blocks: [
      {
        file: 'terminal',
        code: `<span style="color:#71718a"># Install from Marketplace</span>
<span style="color:#34d399">$</span> code --install-extension Vasudev-Jaiswal.mnemosynth

<span style="color:#71718a"># Or search in Extensions panel</span>
<span style="color:#34d399">$</span> Extensions → Search "MNEMOSYNTH" → Install`,
      },
      {
        file: 'features.md',
        code: `<span style="color:#a78bfa">Extension Features:</span>

<span style="color:#34d399">✓</span> Sidebar TreeView — browse memories by type
<span style="color:#34d399">✓</span> Cmd+Shift+M — semantic memory search
<span style="color:#34d399">✓</span> Status Bar — "🧠 1,247 memories" indicator
<span style="color:#34d399">✓</span> 3D Knowledge Graph — react-force-graph
<span style="color:#34d399">✓</span> Memory Timeline — creation/access history
<span style="color:#34d399">✓</span> Right-click "Remember This" context menu
<span style="color:#34d399">✓</span> Command: Run Dream consolidation`,
      },
    ],
  },
  python: {
    title: 'Python API',
    desc: 'Import directly — works with any LLM, any framework, any codebase.',
    blocks: [
      {
        file: 'example.py',
        code: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth</span> <span style="color:#ff7b72">import</span> <span style="color:#e6edf3">Mnemosynth</span>

<span style="color:#71718a"># Initialize (creates ~/.mnemosynth/ on first run)</span>
<span style="color:#e6edf3">brain</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">Mnemosynth</span>()

<span style="color:#71718a"># Store memories (auto-classified by type)</span>
<span style="color:#e6edf3">brain</span>.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"User prefers TypeScript and dark mode"</span>)
<span style="color:#e6edf3">brain</span>.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"Project deadline is March 15, 2026"</span>)

<span style="color:#71718a"># Semantic search</span>
<span style="color:#e6edf3">results</span> <span style="color:#ff7b72">=</span> <span style="color:#e6edf3">brain</span>.<span style="color:#d2a8ff">recall</span>(<span style="color:#a5d6ff">"What language does the user prefer?"</span>)
<span style="color:#ff7b72">for</span> <span style="color:#e6edf3">mem</span> <span style="color:#ff7b72">in</span> <span style="color:#e6edf3">results</span>:
    <span style="color:#d2a8ff">print</span>(<span style="color:#a5d6ff">f"[{mem.confidence:.2f}] {mem.content}"</span>)

<span style="color:#71718a"># Inject memory context into LLM prompt</span>
<span style="color:#e6edf3">digest</span> <span style="color:#ff7b72">=</span> <span style="color:#e6edf3">brain</span>.<span style="color:#d2a8ff">digest</span>(<span style="color:#e6edf3">query</span><span style="color:#ff7b72">=</span><span style="color:#a5d6ff">"Setting up a new project"</span>)

<span style="color:#71718a"># Run dream consolidation</span>
<span style="color:#e6edf3">report</span> <span style="color:#ff7b72">=</span> <span style="color:#e6edf3">brain</span>.<span style="color:#d2a8ff">dream</span>()
<span style="color:#d2a8ff">print</span>(<span style="color:#a5d6ff">f"Promoted {report.promoted} | Resolved {report.contradictions}"</span>)`,
      },
    ],
  },
  adapters: {
    title: 'Agentic Framework Adapters',
    desc: 'Drop-in integrations for CrewAI, LangChain, AutoGen, PydanticAI, and OpenAI Agents SDK.',
    blocks: [
      {
        file: 'crewai_example.py',
        code: `<span style="color:#71718a"># CrewAI — 2 lines to add memory</span>
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.adapters.crewai</span> <span style="color:#ff7b72">import</span> <span style="color:#e6edf3">get_crewai_tools</span>

<span style="color:#e6edf3">brain</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">Mnemosynth</span>()
<span style="color:#e6edf3">tools</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">get_crewai_tools</span>(<span style="color:#e6edf3">brain</span>)
<span style="color:#e6edf3">agent</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">Agent</span>(<span style="color:#e6edf3">role</span><span style="color:#ff7b72">=</span><span style="color:#a5d6ff">"Researcher"</span>, <span style="color:#e6edf3">tools</span><span style="color:#ff7b72">=</span><span style="color:#e6edf3">tools</span>)`,
      },
      {
        file: 'langchain_example.py',
        code: `<span style="color:#71718a"># LangChain / LangGraph</span>
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.adapters.langchain</span> <span style="color:#ff7b72">import</span> <span style="color:#e6edf3">get_mnemosynth_tools</span>
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.adapters.langchain</span> <span style="color:#ff7b72">import</span> <span style="color:#e6edf3">MnemosynthMemory</span>

<span style="color:#71718a"># As tools for a ReAct agent</span>
<span style="color:#e6edf3">tools</span> <span style="color:#ff7b72">=</span> [<span style="color:#d2a8ff">tool</span>(<span style="color:#e6edf3">fn</span>) <span style="color:#ff7b72">for</span> <span style="color:#e6edf3">fn</span> <span style="color:#ff7b72">in</span> <span style="color:#d2a8ff">get_mnemosynth_tools</span>()]

<span style="color:#71718a"># As chain memory</span>
<span style="color:#e6edf3">memory</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">MnemosynthMemory</span>()`,
      },
      {
        file: 'memory_bus_example.py',
        code: `<span style="color:#71718a"># Cross-Agent Memory Bus</span>
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth.adapters.memory_bus</span> <span style="color:#ff7b72">import</span> <span style="color:#e6edf3">MemoryBus</span>

<span style="color:#e6edf3">bus</span> <span style="color:#ff7b72">=</span> <span style="color:#d2a8ff">MemoryBus</span>()
<span style="color:#e6edf3">bus</span>.<span style="color:#d2a8ff">remember</span>(<span style="color:#a5d6ff">"fact"</span>, <span style="color:#e6edf3">namespace</span><span style="color:#ff7b72">=</span><span style="color:#a5d6ff">"researcher"</span>)
<span style="color:#e6edf3">results</span> <span style="color:#ff7b72">=</span> <span style="color:#e6edf3">bus</span>.<span style="color:#d2a8ff">recall</span>(<span style="color:#a5d6ff">"query"</span>, <span style="color:#e6edf3">namespace</span><span style="color:#ff7b72">=</span><span style="color:#a5d6ff">"*"</span>)`,
      },
    ],
  },
}

export default function Setup() {
  const [tab, setTab] = useState<Tab>('pip')

  return (
    <section id="setup" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 72 }}
        >
          <div className="section-label">Quick Start</div>
          <h2 className="section-title" style={{ maxWidth: 550, margin: '0 auto 20px' }}>
            Up & Running in 30 Seconds
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Four integration methods — all leading to the same persistent memory layer.
          </p>
        </motion.div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: 6,
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: 40,
        }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 10,
                border: `1px solid ${tab === t.id ? 'var(--border-accent)' : 'var(--border-subtle)'}`,
                background: tab === t.id ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255,255,255,0.02)',
                color: tab === t.id ? 'var(--accent-purple)' : 'var(--text-tertiary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                transition: 'all 0.25s',
              }}
            >
              {t.icon}
              {t.label}
              {t.badge && (
                <span style={{
                  fontSize: '0.65rem',
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: tab === t.id ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.04)',
                  fontFamily: 'var(--font-mono)',
                }}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            style={{ maxWidth: 720, margin: '0 auto' }}
          >
            <div style={{ marginBottom: 28 }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.3rem',
                fontWeight: 600,
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <ChevronRight size={18} style={{ color: 'var(--accent-purple)' }} />
                {content[tab].title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', paddingLeft: 26 }}>
                {content[tab].desc}
              </p>
            </div>

            {content[tab].blocks.map((block, i) => (
              tab === 'pip'
                ? <AnimatedTerminal key={i} code={block.code} filename={block.file} />
                : <CodeBlock key={i} code={block.code} filename={block.file} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
