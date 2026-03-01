<div align="center">
  <h1>🧠 MNEMOSYNTH</h1>
  <h3>Universal AI Memory Plugin</h3>
  <p><strong>Persistent, verified, hallucination-resistant memory for ANY AI system.</strong></p>
  <p>
    <a href="https://pypi.org/project/mnemosynth/"><img src="https://img.shields.io/pypi/v/mnemosynth?color=%2334d399&label=PyPI&logo=pypi&logoColor=white" alt="PyPI"></a>
    <a href="https://marketplace.visualstudio.com/items?itemName=Vasudev-Jaiswal.mnemosynth"><img src="https://img.shields.io/visual-studio-marketplace/v/Vasudev-Jaiswal.mnemosynth?label=VS%20Code&color=%23007ACC&logo=visual-studio-code&logoColor=white" alt="VS Code"></a>
    <a href="https://pypi.org/project/mnemosynth/"><img src="https://img.shields.io/pypi/dm/mnemosynth?color=%236366f1&label=Downloads" alt="Downloads"></a>
    <img src="https://img.shields.io/badge/Python-≥3.10-blue?logo=python&logoColor=white" alt="Python">
    <img src="https://img.shields.io/badge/tests-216%20passed-brightgreen" alt="Tests">
    <img src="https://img.shields.io/badge/license-Apache%202.0-orange" alt="License">
  </p>
</div>

---

## What Is MNEMOSYNTH?

LLMs forget everything after each session. **MNEMOSYNTH gives AI a second brain** — it stores, verifies, and retrieves knowledge with cognitive memory patterns inspired by neuroscience.

```bash
pip install mnemosynth     # One command — everything works
mnemosynth serve           # Start MCP server for Claude/Cursor/Windsurf
```

> **Zero-config. No Docker. No external databases. No API keys.**
> Everything runs locally under `~/.mnemosynth/`.

---

## 🏗️ Project Structure

```
mnemosynth/
├── mnemosynth-core/        🐍 Python package (PyPI)
├── mnemosynth-extension/   🧩 VS Code extension (Marketplace)
└── mnemosynth-web/         🌐 Landing page & docs (React/Vite)
```

| Project | Stack | Live At |
|---|---|---|
| **[mnemosynth-core](./mnemosynth-core/)** | Python · LanceDB · NetworkX · MCP | [PyPI](https://pypi.org/project/mnemosynth/) |
| **[mnemosynth-extension](./mnemosynth-extension/)** | TypeScript · VS Code API · Webview | [Marketplace](https://marketplace.visualstudio.com/items?itemName=Vasudev-Jaiswal.mnemosynth) |
| **[mnemosynth-web](./mnemosynth-web/)** | React · Vite · Framer Motion · TypeScript | Deploy to Netlify/Vercel |

---

## ✨ Core Features

### Three-Tier Cognitive Memory

| Tier | Brain Analog | What It Stores |
|---|---|---|
| **Episodic** 🔵 | Hippocampus | Events, conversations, timestamped history |
| **Semantic** 🟢 | Neocortex | Verified facts, entity relationships |
| **Procedural** 🟠 | Cerebellum | Tools, schemas, workflows |

### Anti-Hallucination Engine

| Feature | Description |
|---|---|
| 🧊 **Ebbinghaus Decay** | Stale memories lose confidence over time |
| ⚔️ **Contradiction Detection** | DeBERTa NLI flags conflicting facts |
| 💜 **Sentiment Scoring** | Emotional memories rank higher in retrieval |
| 🛡️ **Immune System** | Blocks prompt injections, rate limits, quarantines |
| 📊 **Corroboration** | Repeated observations boost confidence |
| 💤 **Dream Consolidation** | HDBSCAN clusters → promote to verified facts |

### Agentic Framework Adapters

```python
from mnemosynth.adapters.crewai import get_crewai_tools       # CrewAI
from mnemosynth.adapters.langchain import MnemosynthMemory     # LangChain
from mnemosynth.adapters.autogen import get_autogen_tools      # AutoGen
from mnemosynth.adapters.memory_bus import MemoryBus           # Cross-Agent Bus
```

### Causal Memory Chains

```python
from mnemosynth.engine.causal import CausalChainEngine
engine = CausalChainEngine(brain)
engine.record_chain(
    decision="Use SQLite", reasons=["Zero-config"], outcome="Users can pip install"
)
```

### Agent-to-Agent (A2A) Protocol

```python
from mnemosynth.a2a import A2AProtocol
proto = A2AProtocol(brain)
proto.share_memory("User prefers Python", source_agent="researcher", visibility="shared")
```

### OpenTelemetry Tracing

```python
from mnemosynth.telemetry import instrument_brain
instrument_brain(brain)  # All operations now emit traces + metrics
```

### Production DB Backends

```python
from mnemosynth.stores.qdrant_store import QdrantEpisodicStore     # Qdrant
from mnemosynth.stores.falkordb_store import FalkorDBSemanticStore  # FalkorDB
from mnemosynth.stores.postgres_store import PostgresStore          # PostgreSQL
---

## 🚀 Upcoming Features

- **Native IDE Integrations** - Deep integration with popular IDEs beyond VS Code
- **Chronological Timeline & Conflict Resolution** - Enhanced timeline view with advanced conflict detection and resolution
- **Privacy First** - End-to-end encryption and privacy-focused architecture

---

## 🚀 Quick Start

### Python API
```python
from mnemosynth import Mnemosynth
brain = Mnemosynth()
brain.remember("User prefers Python and dark mode")
results = brain.recall("What does the user prefer?")
brain.dream()
```

### MCP Server
```json
{ "mcpServers": { "mnemosynth": { "command": "mnemosynth", "args": ["serve"] } } }
```

### VS Code Extension
```bash
code --install-extension Vasudev-Jaiswal.mnemosynth
```

---

## 🛠️ CLI

```bash
mnemosynth serve              # Start MCP server
mnemosynth stats              # Memory dashboard
mnemosynth search "query"     # Semantic search
mnemosynth inspect            # Browse memory tree
mnemosynth dream              # Run consolidation
mnemosynth export -o out.json # Export to JSON
```

---

## 📁 Development

```bash
# Core
cd mnemosynth-core && pip install -e ".[dev]" && pytest

# Extension
cd mnemosynth-extension && npm install && npm run compile

# Web
cd mnemosynth-web && npm install && npm run dev
```

---

## 🔗 Links

| Resource | URL |
|----------|-----|
| **PyPI Package** | [pypi.org/project/mnemosynth](https://pypi.org/project/mnemosynth/) |
| **VS Code Extension** | [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=Vasudev-Jaiswal.mnemosynth) |
| **GitHub Repository** | [github.com/vasudevjaiswal/mnemosynth](https://github.com/vasudevjaiswal/mnemosynth) |
| **Web Documentation** | [mnemosynth.tech](https://mnemosynth.tech) |

---

## 📄 License

[Apache 2.0](./LICENSE) — © 2025 [Vasudev Jaiswal](https://github.com/vasudevjaiswal)

---

<div align="center">
  <strong>🧠 MNEMOSYNTH</strong> — Because AI shouldn't have amnesia.<br>
  <sub>pip install mnemosynth · one command · AI remembers everything</sub>
</div>

