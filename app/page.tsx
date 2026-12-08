import { existsSync } from 'node:fs'
import { join } from 'node:path'
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Projects from '@/components/Projects'
import Achievements from '@/components/Achievements'
import Interests from '@/components/Interests'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import PortfolioRain from '@/components/PortfolioRain'
import { profile } from '@/lib/portfolio'

export default function Home() {
  const resume = existsSync(join(process.cwd(), 'public', 'resume.pdf')) ? '/resume.pdf' : null
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: profile.name,
    jobTitle: profile.title, url: profile.url, sameAs: [profile.github, profile.linkedin] }

  return (
    <div className="portfolio min-h-screen" suppressHydrationWarning>
      <a className="skip-link" href="#content">Skip to content</a>
      <PortfolioRain />
      <div className="portfolio-content">
        <Nav resume={resume} />
        <main id="content" tabIndex={-1}>
          <Hero />
          <About />
          <Projects />
          <Achievements />
          <Interests />
          <Contact />
        </main>
        <Footer />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
    </div>
  )
}
