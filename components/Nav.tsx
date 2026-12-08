'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { sections } from '@/lib/portfolio'
import CommandPalette from './CommandPalette'

export default function Nav({ resume }: { resume: string | null }) {
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const bands = sections.map(({ id }) => document.getElementById(id)!)
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('entered')
        reveal.unobserve(entry.target)
      }
    })
    bands.slice(1).forEach(band => reveal.observe(band))
    let frame = 0
    let offsets: number[] = []
    let distance = 0
    function update() {
      frame = 0
      const y = window.scrollY
      const fraction = Math.max(0, Math.min(1, y / Math.max(1, distance)))
      if (bar.current) bar.current.style.transform = `scaleX(${fraction})`
      const index = offsets.findLastIndex(top => top <= y + innerHeight * .35)
      setActive(bands[fraction >= .999 ? bands.length - 1 : Math.max(0, index)].id)
    }
    function measure() {
      offsets = bands.map(band => band.getBoundingClientRect().top + scrollY)
      distance = document.documentElement.scrollHeight - innerHeight
      update()
    }
    function scroll() { if (!frame) frame = requestAnimationFrame(update) }
    const resize = new ResizeObserver(measure)
    bands.forEach(band => resize.observe(band))
    resize.observe(document.body)
    measure()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      resize.disconnect()
      reveal.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const links = sections.slice(1).map(({ id, label }) => (
    <a href={`#${id}`} key={id} aria-current={active === id ? 'location' : undefined}
      onClick={() => setOpen(false)}>{label}</a>
  ))

  return (
    <nav className="site-nav" aria-label="Portfolio" onKeyDown={event => {
      if (event.key === 'Escape' && open) { setOpen(false); menu.current?.focus() }
    }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-4">
        <a href="#home" className="brand mr-auto" aria-current={active === 'home' ? 'location' : undefined}
          onClick={() => setOpen(false)}><span>∞</span> InfinityWards</a>
        <div className="nav-links hidden lg:flex">{links}</div>
        <CommandPalette resume={resume} onOpen={() => setOpen(false)} />
        <button type="button" ref={menu} className="nav-button lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open} aria-controls="mobile-links" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <div id="mobile-links" hidden={!open} className="mobile-links nav-links lg:hidden">{links}</div>
      <div className="reading-progress" aria-hidden="true" ref={bar} />
    </nav>
  )
}
