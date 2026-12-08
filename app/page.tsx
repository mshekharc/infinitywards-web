import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Projects from '@/components/Projects'
import Achievements from '@/components/Achievements'
import Interests from '@/components/Interests'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import PortfolioRain from '@/components/PortfolioRain'

export default function Home() {
  return (
    <main className="portfolio min-h-screen" tabIndex={-1}>
      <PortfolioRain />
      <div className="portfolio-content">
        <Nav />
        <Hero />
        <About />
        <Projects />
        <Achievements />
        <Interests />
        <Contact />
        <Footer />
      </div>
    </main>
  )
}
