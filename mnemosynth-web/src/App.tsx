import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import Architecture from './components/Architecture'
import Setup from './components/Setup'
import Integrations from './components/Integrations'
import Comparison from './components/Comparison'
import Showcase from './components/Showcase'
import Docs from './components/Docs'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      {/* Background layers */}
      <div className="noise-overlay" />
      <div className="mesh-bg" />
      <div className="grid-bg" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <Navbar />
      <main>
        <Hero />
        <div className="glow-divider" />
        <Features />
        <div className="glow-divider" />
        <Showcase />
        <div className="glow-divider" />
        <Architecture />
        <div className="glow-divider" />
        <Setup />
        <div className="glow-divider" />
        <Integrations />
        <div className="glow-divider" />
        <Comparison />
        <div className="glow-divider" />
        <Docs />
      </main>
      <Footer />
    </>
  )
}
