import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowRight } from 'lucide-react'
import Logo from './Logo'

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Setup', href: '#setup' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'Docs', href: '#docs' },
  { label: 'Showcase', href: '#showcase' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          background: scrolled ? 'rgba(5, 5, 8, 0.75)' : 'transparent',
          backdropFilter: scrolled ? 'blur(24px) saturate(200%)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
          transition: 'background 0.4s, border 0.4s, backdrop-filter 0.4s',
        }}
      >
        <div style={{
          maxWidth: 1240,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <a href="#" style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.15rem',
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)',
          }}>
            <Logo size={34} />
            <span>
              MNEMO<span style={{ color: 'var(--accent-purple)' }}>SYNTH</span>
            </span>
          </a>

          {/* Desktop links */}
          <div className="desktop-nav" style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            {navLinks.map(l => (
              <a
                key={l.href}
                href={l.href}
                style={{
                  color: 'var(--text-tertiary)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  padding: '8px 14px',
                  borderRadius: 8,
                  transition: 'all 0.25s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = 'var(--text-tertiary)'
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                {l.label}
              </a>
            ))}
            <div style={{ width: 1, height: 24, background: 'var(--border-subtle)', margin: '0 8px' }} />
            <a href="#setup" className="btn btn-primary" style={{
              padding: '9px 20px',
              fontSize: '0.82rem',
              borderRadius: 10,
            }}>
              Get Started <ArrowRight size={14} />
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            className="mobile-nav-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'fixed',
              top: 72,
              left: 0,
              right: 0,
              zIndex: 99,
              background: 'rgba(5, 5, 8, 0.95)',
              backdropFilter: 'blur(24px)',
              padding: '16px 24px 24px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {navLinks.map(l => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  padding: '12px 16px',
                  borderRadius: 10,
                  transition: 'background 0.2s',
                }}
              >
                {l.label}
              </a>
            ))}
            <a href="#setup" className="btn btn-primary" style={{
              marginTop: 8,
              padding: '12px 24px',
              textAlign: 'center',
              justifyContent: 'center',
            }}>
              Get Started <ArrowRight size={14} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
