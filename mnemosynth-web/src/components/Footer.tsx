import Logo from './Logo'

const links: Record<string, { label: string; href: string }[]> = {
  Product: [
    { label: 'MCP Server', href: '#setup' },
    { label: 'CLI Tools', href: '#docs' },
    { label: 'VS Code Extension', href: 'https://marketplace.visualstudio.com/items?itemName=Vasudev-Jaiswal.mnemosynth' },
    { label: 'Python SDK', href: 'https://pypi.org/project/mnemosynth/' },
  ],
  Developers: [
    { label: 'Documentation', href: '#docs' },
    { label: 'PyPI Package', href: 'https://pypi.org/project/mnemosynth/' },
    { label: 'Adapters', href: '#integrations' },
    { label: 'GitHub', href: 'https://github.com/vasudevjaiswal/mnemosynth' },
  ],
  Resources: [
    { label: 'Architecture', href: '#architecture' },
    { label: 'Features', href: '#features' },
    { label: 'Comparison', href: '#comparison' },
    { label: 'Showcase', href: '#showcase' },
  ],
}

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-subtle)',
      padding: '64px 0 40px',
      background: 'rgba(5,5,8,0.8)',
    }}>
      <div className="container">
        <div className="footer-grid" style={{
          display: 'grid',
          gridTemplateColumns: '1.4fr repeat(3, 1fr)',
          gap: 48,
          marginBottom: 56,
        }}>
          <style>{`
            @media (max-width: 768px) {
              .footer-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
            }
          `}</style>
          {/* Brand column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <Logo size={30} />
              <span style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1.05rem',
                letterSpacing: '-0.01em',
              }}>
                MNEMO<span style={{ color: '#8b5cf6' }}>SYNTH</span>
              </span>
            </div>
            <p style={{
              fontSize: '0.82rem',
              color: 'var(--text-tertiary)',
              lineHeight: 1.7,
              maxWidth: 300,
              marginBottom: 20,
            }}>
              Persistent, verified, hallucination-resistant memory for every AI system.
              Named after Mnemosyne — the Greek goddess of memory.
            </p>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              padding: '8px 14px',
              background: 'rgba(139,92,246,0.06)',
              border: '1px solid rgba(139,92,246,0.12)',
              borderRadius: 8,
              color: '#8b5cf6',
              display: 'inline-block',
            }}>
              pip install mnemosynth
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([heading, items]) => (
            <div key={heading}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--text-muted)',
                marginBottom: 18,
              }}>
                {heading}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map(item => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--text-tertiary)',
                        textDecoration: 'none',
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-tertiary)')}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <span style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
          }}>
            &copy; {new Date().getFullYear()} MNEMOSYNTH — Open Source under Apache 2.0 License
          </span>
          <a
            href="https://github.com/vasudevjaiswal/mnemosynth"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              color: 'var(--text-muted)',
              opacity: 0.8,
              textDecoration: 'none',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
          >
            github.com/vasudevjaiswal/mnemosynth
          </a>
        </div>
      </div>
    </footer>
  )
}

