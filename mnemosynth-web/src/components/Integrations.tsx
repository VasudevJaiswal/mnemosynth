import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type FW = 'crewai' | 'autogen' | 'langgraph' | 'openai' | 'pydanticai' | 'custom'

const frameworks: { id: FW; name: string; tagline: string; stars: string; color: string }[] = [
  { id: 'crewai', name: 'CrewAI', tagline: 'Multi-agent orchestration', stars: '44.8k', color: '#f59e0b' },
  { id: 'autogen', name: 'AutoGen', tagline: 'Native MCP support', stars: '55k', color: '#3b82f6' },
  { id: 'langgraph', name: 'LangGraph', tagline: 'Stateful agent graphs', stars: '25.3k', color: '#10b981' },
  { id: 'openai', name: 'OpenAI SDK', tagline: 'Agents + MCP', stars: '19.2k', color: '#6366f1' },
  { id: 'pydanticai', name: 'PydanticAI', tagline: 'Type-safe agents', stars: '15.1k', color: '#ec4899' },
  { id: 'custom', name: 'Any Agent', tagline: 'Direct Python API', stars: '∞', color: '#8b5cf6' },
]

const code: Record<FW, string> = {
  crewai: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">crewai</span> <span style="color:#ff7b72">import</span> Agent, Task, Crew
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">crewai_tools</span> <span style="color:#ff7b72">import</span> Tool
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth</span> <span style="color:#ff7b72">import</span> Mnemosynth

brain = <span style="color:#d2a8ff">Mnemosynth</span>()

<span style="color:#71718a"># Wrap as CrewAI tools</span>
memory_tool = <span style="color:#d2a8ff">Tool</span>(
    name=<span style="color:#a5d6ff">"Long Term Memory"</span>,
    func=brain.recall,
    description=<span style="color:#a5d6ff">"Search persistent memory"</span>
)

agent = <span style="color:#d2a8ff">Agent</span>(
    role=<span style="color:#a5d6ff">"Researcher"</span>,
    tools=[memory_tool]
)`,
  autogen: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">autogen_ext.tools.mcp</span> <span style="color:#ff7b72">import</span> McpWorkbench, StdioServerParams
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">autogen_agentchat.agents</span> <span style="color:#ff7b72">import</span> AssistantAgent

<span style="color:#71718a"># Native MCP — zero wrapper code</span>
params = <span style="color:#d2a8ff">StdioServerParams</span>(
    command=<span style="color:#a5d6ff">"mnemosynth"</span>,
    args=[<span style="color:#a5d6ff">"serve"</span>]
)

<span style="color:#ff7b72">async with</span> <span style="color:#d2a8ff">McpWorkbench</span>(params) <span style="color:#ff7b72">as</span> mcp:
    agent = <span style="color:#d2a8ff">AssistantAgent</span>(
        <span style="color:#a5d6ff">"assistant"</span>,
        workbench=mcp
    )`,
  langgraph: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">langgraph.prebuilt</span> <span style="color:#ff7b72">import</span> create_react_agent
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">langchain_core.tools</span> <span style="color:#ff7b72">import</span> tool
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth</span> <span style="color:#ff7b72">import</span> Mnemosynth

brain = <span style="color:#d2a8ff">Mnemosynth</span>()

<span style="color:#d2a8ff">@tool</span>
<span style="color:#ff7b72">def</span> <span style="color:#d2a8ff">search_memory</span>(query: <span style="color:#79c0ff">str</span>) -> <span style="color:#79c0ff">str</span>:
    <span style="color:#a5d6ff">"""Search long-term memory"""</span>
    <span style="color:#ff7b72">return</span> brain.<span style="color:#d2a8ff">recall</span>(query)

agent = <span style="color:#d2a8ff">create_react_agent</span>(
    model, tools=[search_memory]
)`,
  openai: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">agents</span> <span style="color:#ff7b72">import</span> Agent, Runner
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">agents.mcp</span> <span style="color:#ff7b72">import</span> McpWorkbench, StdioServerParams

<span style="color:#71718a"># OpenAI Agents SDK + native MCP</span>
params = <span style="color:#d2a8ff">StdioServerParams</span>(
    command=<span style="color:#a5d6ff">"mnemosynth"</span>,
    args=[<span style="color:#a5d6ff">"serve"</span>]
)

<span style="color:#ff7b72">async with</span> <span style="color:#d2a8ff">McpWorkbench</span>(params) <span style="color:#ff7b72">as</span> mcp:
    agent = <span style="color:#d2a8ff">Agent</span>(
        name=<span style="color:#a5d6ff">"Assistant"</span>,
        workbench=mcp
    )
    result = <span style="color:#ff7b72">await</span> Runner.<span style="color:#d2a8ff">run</span>(agent, <span style="color:#a5d6ff">"..."</span>)`,
  pydanticai: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">pydantic_ai</span> <span style="color:#ff7b72">import</span> Agent
<span style="color:#ff7b72">from</span> <span style="color:#ffa657">pydantic_ai.mcp</span> <span style="color:#ff7b72">import</span> MCPServerStdio

<span style="color:#71718a"># PydanticAI — type-safe + MCP</span>
server = <span style="color:#d2a8ff">MCPServerStdio</span>(
    <span style="color:#a5d6ff">"mnemosynth"</span>,
    args=[<span style="color:#a5d6ff">"serve"</span>]
)

agent = <span style="color:#d2a8ff">Agent</span>(
    <span style="color:#a5d6ff">"openai:gpt-4o"</span>,
    mcp_servers=[server]
)

result = agent.<span style="color:#d2a8ff">run_sync</span>(<span style="color:#a5d6ff">"What do you know about me?"</span>)`,
  custom: `<span style="color:#ff7b72">from</span> <span style="color:#ffa657">mnemosynth</span> <span style="color:#ff7b72">import</span> Mnemosynth

brain = <span style="color:#d2a8ff">Mnemosynth</span>()

<span style="color:#71718a"># Before LLM call — inject memory context</span>
digest = brain.<span style="color:#d2a8ff">digest</span>(query=user_message)
prompt = <span style="color:#a5d6ff">f"{digest}\\n\\nUser: {user_message}"</span>

<span style="color:#71718a"># Call ANY LLM</span>
response = llm.<span style="color:#d2a8ff">generate</span>(prompt)

<span style="color:#71718a"># After — extract & store new facts</span>
brain.<span style="color:#d2a8ff">ingest</span>(response)`,
}

const insights: Record<FW, string> = {
  crewai: 'CrewAI memories die when the crew finishes. MNEMOSYNTH persists across sessions, crews, and projects.',
  autogen: 'AutoGen has native MCP via McpWorkbench — zero wrapper code. All 8 MNEMOSYNTH tools available instantly.',
  langgraph: 'LangGraph handles session state. MNEMOSYNTH handles lifetime-persistent semantic memory + knowledge graph.',
  openai: 'OpenAI Sessions store raw conversation. MNEMOSYNTH extracts facts, detects contradictions, builds a graph.',
  pydanticai: 'PydanticAI supports A2A protocol — MNEMOSYNTH can act as a discoverable "Memory Agent" in multi-agent systems.',
  custom: 'Three calls: digest() before, generate(), ingest() after. Works with ANY LLM, ANY framework, ANY language via MCP.',
}

export default function Integrations() {
  const [active, setActive] = useState<FW>('crewai')

  return (
    <section id="integrations" style={{ padding: '140px 0 120px' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 72 }}
        >
          <div className="section-label">Integrations</div>
          <h2 className="section-title" style={{ maxWidth: 650, margin: '0 auto 20px' }}>
            Works With Every Framework
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Native MCP protocol for AutoGen, OpenAI SDK, PydanticAI. Python tool wrappers for CrewAI, LangGraph, or any custom agent.
          </p>
        </motion.div>

        <div
          className="integrations-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 24,
            maxWidth: 960,
            margin: '0 auto',
          }}
        >
          <style>{`@media (min-width: 769px) { .integrations-grid { grid-template-columns: 260px 1fr !important; } }`}</style>
          {/* Framework list */}
          <div className="fw-list" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            <style>{`
              @media (min-width: 769px) { .fw-list { flex-direction: column !important; flex-wrap: nowrap !important; } }
              @media (max-width: 768px) { .fw-detail { display: none !important; } .fw-btn { padding: 10px 14px !important; gap: 10px !important; } }
            `}</style>
            {frameworks.map(f => (
              <button
                key={f.id}
                className="fw-btn"
                onClick={() => setActive(f.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 18px',
                  borderRadius: 12,
                  border: `1px solid ${active === f.id ? f.color + '30' : 'transparent'}`,
                  background: active === f.id ? `${f.color}08` : 'transparent',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                  textAlign: 'left',
                  transition: 'all 0.25s',
                  flex: '0 0 auto',
                }}
              >
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: active === f.id ? `${f.color}15` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${active === f.id ? f.color + '25' : 'var(--border-subtle)'}`,
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: f.color,
                  transition: 'all 0.25s',
                  flexShrink: 0,
                }}>
                  {f.name.slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{f.name}</div>
                  <div className="fw-detail" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{f.tagline}</div>
                </div>
                <span className="fw-detail" style={{
                  fontSize: '0.68rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                }}>
                  {f.stars}★
                </span>
              </button>
            ))}
          </div>

          {/* Code panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="terminal-window">
                <div className="terminal-header">
                  <div className="terminal-dot red" />
                  <div className="terminal-dot yellow" />
                  <div className="terminal-dot green" />
                  <span style={{
                    marginLeft: 12,
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                  }}>
                    {frameworks.find(f => f.id === active)?.name} + MNEMOSYNTH
                  </span>
                </div>
                <pre className="terminal-body" style={{
                  margin: 0,
                  padding: '24px',
                  fontSize: '0.8rem',
                  lineHeight: 1.75,
                }}>
                  <code dangerouslySetInnerHTML={{ __html: code[active] }} />
                </pre>
              </div>

              {/* Insight */}
              <div style={{
                marginTop: 12,
                padding: '14px 18px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 12,
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                display: 'flex',
                gap: 10,
              }}>
                <span style={{ color: 'var(--accent-purple)', flexShrink: 0, fontSize: '0.9rem' }}>→</span>
                {insights[active]}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
