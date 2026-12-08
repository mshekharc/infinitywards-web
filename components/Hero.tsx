export default function Hero() {
  return (
    <section id="home" tabIndex={-1} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(99,102,241,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="rain-scrim relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div
          className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase mb-8 px-4 py-2 rounded-full"
          style={{
            border: '1px solid var(--surface-border)',
            background: 'var(--surface)',
            color: 'var(--accent)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
          Network Engineer &amp; Builder
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
          Mrigank{' '}
          <span style={{ color: 'var(--accent)' }}>Shekhar</span>
          <br />Chaubey
        </h1>

        <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: 'var(--muted)' }}>
          Building networks that scale and systems that think.
          Cisco SD-WAN specialist by day, AI tinkerer by night.
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <a
            href="#projects"
            className="px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 hover:opacity-90"
            style={{ background: 'var(--accent-fill)', color: 'white' }}
          >
            View my work
          </a>
          <a
            href="#contact"
            className="px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-white/5"
            style={{ border: '1px solid var(--surface-border)', color: 'var(--foreground)' }}
          >
            Get in touch
          </a>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="rain-scrim text-xs" style={{ color: 'var(--muted)' }}>scroll</span>
        <div className="w-px h-8 animate-pulse" style={{ background: 'var(--accent)' }} />
      </div>
    </section>
  )
}
