import { profile } from '@/lib/portfolio'

export default function Footer() {
  return (
    <footer
      className="py-8 px-6 text-center text-sm"
      style={{
        color: 'var(--muted)',
        borderTop: '1px solid var(--surface-border)',
      }}
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>
          <span style={{ color: 'var(--accent)' }}>∞</span> InfinityWards — Mrigank Shekhar Chaubey
        </span>
        <div className="flex flex-wrap justify-center gap-6">
          <a href="/rain.html" className="hover:text-white transition-colors">
            Digital rain
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-white transition-colors"
          >
            Email
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  )
}
