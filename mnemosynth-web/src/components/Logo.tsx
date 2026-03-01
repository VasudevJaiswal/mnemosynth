export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logoGrad1" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="logoGrad2" x1="0" y1="48" x2="48" y2="0">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <filter id="logoGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Outer ring */}
      <circle cx="24" cy="24" r="22" stroke="url(#logoGrad1)" strokeWidth="1.5" fill="none" opacity="0.6" />
      
      {/* Inner hexagonal shape */}
      <path
        d="M24 6L38 14V30L24 38L10 30V14L24 6Z"
        stroke="url(#logoGrad1)"
        strokeWidth="1.5"
        fill="rgba(139, 92, 246, 0.05)"
        strokeLinejoin="round"
      />
      
      {/* Neural network nodes */}
      <circle cx="24" cy="12" r="2.5" fill="url(#logoGrad1)" filter="url(#logoGlow)" />
      <circle cx="14" cy="20" r="2" fill="#818cf8" filter="url(#logoGlow)" />
      <circle cx="34" cy="20" r="2" fill="#38bdf8" filter="url(#logoGlow)" />
      <circle cx="24" cy="24" r="3.5" fill="url(#logoGrad1)" filter="url(#logoGlow)" />
      <circle cx="14" cy="32" r="2" fill="#34d399" filter="url(#logoGlow)" />
      <circle cx="34" cy="32" r="2" fill="#c084fc" filter="url(#logoGlow)" />
      <circle cx="24" cy="36" r="2.5" fill="url(#logoGrad2)" filter="url(#logoGlow)" />
      
      {/* Neural connections */}
      <line x1="24" y1="12" x2="14" y2="20" stroke="url(#logoGrad1)" strokeWidth="0.8" opacity="0.5" />
      <line x1="24" y1="12" x2="34" y2="20" stroke="url(#logoGrad1)" strokeWidth="0.8" opacity="0.5" />
      <line x1="24" y1="12" x2="24" y2="24" stroke="url(#logoGrad1)" strokeWidth="0.8" opacity="0.4" />
      <line x1="14" y1="20" x2="24" y2="24" stroke="url(#logoGrad1)" strokeWidth="0.8" opacity="0.5" />
      <line x1="34" y1="20" x2="24" y2="24" stroke="url(#logoGrad1)" strokeWidth="0.8" opacity="0.5" />
      <line x1="24" y1="24" x2="14" y2="32" stroke="url(#logoGrad2)" strokeWidth="0.8" opacity="0.5" />
      <line x1="24" y1="24" x2="34" y2="32" stroke="url(#logoGrad2)" strokeWidth="0.8" opacity="0.5" />
      <line x1="24" y1="24" x2="24" y2="36" stroke="url(#logoGrad2)" strokeWidth="0.8" opacity="0.4" />
      <line x1="14" y1="32" x2="24" y2="36" stroke="url(#logoGrad2)" strokeWidth="0.8" opacity="0.5" />
      <line x1="34" y1="32" x2="24" y2="36" stroke="url(#logoGrad2)" strokeWidth="0.8" opacity="0.5" />
      
      {/* Cross connections */}
      <line x1="14" y1="20" x2="34" y2="32" stroke="rgba(139,92,246,0.2)" strokeWidth="0.5" strokeDasharray="2 3" />
      <line x1="34" y1="20" x2="14" y2="32" stroke="rgba(56,189,248,0.2)" strokeWidth="0.5" strokeDasharray="2 3" />
    </svg>
  )
}
