import Image from 'next/image'
import { ArrowUpRight, Braces, Layers, Network, Terminal } from 'lucide-react'
import { profile } from '@/lib/portfolio'

type Project = {
  title: string
  description: string
  tags: string[]
  status: string
  icon: typeof Network
  note: string
  thumbnail?: { src: string, alt: string }
  repo?: string
  live?: string
}

const projects: Project[] = [
  {
    title: 'CML SD-WAN Lab',
    icon: Network,
    note: 'Centralized control policies, application-aware routing, hub-and-spoke, and data policies were verified with live traffic.',
    description: 'Full Cisco SD-WAN topology in Cisco Modeling Labs — vManage, vSmart, vBond, and C8000v edges with centralized policies, AAR, hub-and-spoke, and VPN segmentation.',
    tags: ['Cisco SD-WAN', 'CML', 'Python', 'REST API'],
    status: 'Active',
  },
  {
    title: 'Agent Studio',
    icon: Layers,
    note: 'Shared authentication eliminates repeated auth prompts across the three development tools.',
    description: 'Multi-agent workspace integrating Claude Code, OpenAI Codex CLI, and Cursor with unified authentication and shared API key management.',
    tags: ['Claude API', 'OpenAI', 'Next.js', 'Python'],
    status: 'Active',
  },
  {
    title: 'Network Automation Scripts',
    icon: Terminal,
    note: 'The scripts use the vManage REST API to work with certificates, verify OMP, and deploy policies.',
    description: 'Python-based automation for SD-WAN policy management via vManage REST API — certificate lifecycle, OMP verification, and policy deployment.',
    tags: ['Python', 'REST API', 'SD-WAN', 'Automation'],
    status: 'Active',
  },
  {
    title: 'InfinityWards.com',
    icon: Braces,
    live: profile.url,
    note: 'Next.js serves the portfolio, Supabase handles contact messages, and Vercel hosts the custom domain.',
    description: 'This site — a dynamic full-stack personal portfolio built with Next.js, Tailwind CSS, and Supabase. Deployed on Vercel with custom domain.',
    tags: ['Next.js', 'Supabase', 'Vercel', 'TypeScript'],
    status: 'Live',
  },
]

export default function Projects() {
  return (
    <section tabIndex={-1} id="projects" className="portfolio-band py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <header className="rain-scrim w-fit mb-12">
          <span className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--accent)' }}>
            Projects
          </span>
          <h2 className="text-4xl font-bold mt-3">Things I&apos;ve built</h2>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {projects.map(p => (
            <article key={p.title} className="project-card">
              {p.thumbnail && <Image src={p.thumbnail.src} alt={p.thumbnail.alt}
                width={720} height={405} sizes="(min-width: 768px) 50vw, 100vw" className="project-thumbnail" />}
              <div className="flex justify-between items-center">
                <p.icon size={26} strokeWidth={1.5} aria-hidden="true" className="project-icon" />
                <span className="project-status">{p.status}</span>
              </div>
              <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
              <p className="project-description">{p.description}</p>
              <ul className="project-tags" aria-label="Technologies">
                {p.tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
              <details>
                <summary>Implementation notes<span className="sr-only"> for {p.title}</span></summary>
                <p>{p.note}</p>
              </details>
              {(p.repo || p.live) && <div className="project-links">
                {p.repo && <a href={p.repo}>Repository<span className="sr-only"> for {p.title}</span> <ArrowUpRight size={15} /></a>}
                {p.live && <a href={p.live}>Live site<span className="sr-only"> for {p.title}</span> <ArrowUpRight size={15} /></a>}
              </div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
