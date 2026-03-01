<div align="center">
  <h1>🧠 MNEMOSYNTH Web</h1>
  <h3>Landing Page & Documentation</h3>
  <p><em>Beautiful, animated landing page for the MNEMOSYNTH AI memory system.</em></p>
  <p>
    <img src="https://img.shields.io/badge/React-18-blue?logo=react&logoColor=white" alt="React">
    <img src="https://img.shields.io/badge/Vite-5-purple?logo=vite&logoColor=white" alt="Vite">
    <img src="https://img.shields.io/badge/Framer%20Motion-11-pink" alt="Framer Motion">
    <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white" alt="TypeScript">
  </p>
</div>

---

## ✨ Features

- **Animated Hero** — Gradient mesh background with floating particle effects
- **Interactive Code Terminals** — Typing animations for pip, MCP, Python, and Adapter examples
- **Three-Tier Architecture** — Animated diagram of Episodic/Semantic/Procedural memory
- **Feature Showcase** — Cards with hover effects and micro-animations
- **Comparison Table** — MNEMOSYNTH vs traditional RAG approaches
- **Framework Integrations** — Logo cards for CrewAI, LangChain, AutoGen, etc.
- **Responsive Design** — Mobile, tablet, and desktop layouts
- **Dark Theme** — Premium glassmorphism aesthetic throughout

---

## 🚀 Development

### Install Dependencies

```bash
npm install
```

### Run Dev Server

```bash
npm run dev
```

Opens at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Output in `dist/` — deploy to Netlify, Vercel, or any static host.

---

## 🏗️ Components

| Component | What It Renders |
|---|---|
| `Hero.tsx` | Main hero section with animated gradient |
| `Features.tsx` | Feature cards with hover effects |
| `Setup.tsx` | Tabbed code terminals (pip, MCP, VS Code, Python, Adapters) |
| `Architecture.tsx` | Three-tier memory diagram |
| `Showcase.tsx` | Code examples and demos |
| `Comparison.tsx` | MNEMOSYNTH vs alternatives table |
| `Integrations.tsx` | Framework adapter logos |
| `Navbar.tsx` | Sticky navigation bar |
| `Footer.tsx` | Links and credits |
| `Logo.tsx` | Animated 🧠 logo |

---

## 📦 Deploy

### Netlify

```bash
npm run build
# Upload dist/ to Netlify
```

### Vercel

```bash
npx vercel --prod
```

---

<div align="center">
  <sub>Built by <a href="https://github.com/vasudevjaiswal">Vasudev Jaiswal</a> · Apache 2.0</sub>
</div>
