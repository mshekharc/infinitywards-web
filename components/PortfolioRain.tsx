'use client'

import { useEffect, useRef } from 'react'

type Interaction = { x: number, y: number, strength: number, scroll: number }
type RainRenderer = {
  resize: (quality: number) => void
  render: (time: number, drift: number, opening: number | undefined, input: Interaction) => void
  dispose: () => void
}

declare global {
  interface Window {
    InfinityRain?: {
      attach: (canvas: HTMLCanvasElement, options: { allowCanvas2D: boolean }) => RainRenderer
      intro?: { reveal: number, end: number }
    }
  }
}

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

// Runs as the server HTML is parsed, before the portfolio content can paint.
// If hydration or the renderer stalls, release the server-rendered page.
const prepareOpening = `(() => {
  const host = document.currentScript.parentElement;
  const nav = performance.getEntriesByType('navigation')[0];
  if (document.hidden || location.hash || scrollY >= 8 || nav?.type === 'back_forward' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  host.dataset.opening = 'pending';
  setTimeout(() => {
    if (host.dataset.opening === 'pending') delete host.dataset.opening;
  }, 4000);
})();`

export default function PortfolioRain() {
  const field = useRef<HTMLDivElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const playback = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const layer = field.current!, control = playback.current!, skipButton = skip.current!
    const host = layer.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData: boolean } }).connection
    let cleanup = () => {}
    let paused = false

    function showPage() {
      const hadFocus = document.activeElement === skipButton
      delete host.dataset.opening
      if (hadFocus) document.getElementById('content')?.focus({ preventScroll: true })
    }

    function skipIntro() {
      showPage()
      document.getElementById('content')?.focus({ preventScroll: true })
    }

    function preference() {
      cleanup()
      const reason = motion.matches ? 'reduced motion' : connection?.saveData ? 'data saver' : ''
      control.disabled = true
      control.setAttribute('aria-label', reason ? `Rain off (${reason})` : 'Background rain loading')
      layer.dataset.phase = 'poster'
      if (reason || document.hidden || location.hash || scrollY >= 8) showPage()
      if (reason) return

      const events = new AbortController()
      const { signal } = events
      let renderer: RainRenderer | undefined
      let observer: IntersectionObserver | undefined
      let script: HTMLScriptElement | undefined
      let frame = 0, openingStarted = 0, introActive = false
      let timing = { reveal: 3.3, end: 4.4 }
      let inView = false, previous = 0, elapsed = 0, lastMove = -10000
      const input: Interaction = { x: 0, y: 0, strength: 0, scroll: scrollY }
      function stop() {
        events.abort()
        cancelAnimationFrame(frame)
        observer?.disconnect()
        script?.remove()
        renderer?.dispose()
        layer.replaceChildren()
      }
      cleanup = stop
      function failed() {
        showPage()
        stop()
        cleanup = () => {}
        layer.dataset.phase = 'poster'
        control.disabled = true
        control.setAttribute('aria-label', 'Background rain unavailable')
      }
      function draw(now: number) {
        if (!renderer || !inView || document.hidden || paused) return
        // The page reveals at timing.reveal while the wordmark keeps dissolving
        // until timing.end. A skip (or scroll, hash, etc.) before the reveal ends it at once.
        let opening = introActive ? (now - openingStarted) / 1000 : undefined
        if (opening !== undefined) {
          if (host.dataset.opening && opening >= timing.reveal) showPage()
          else if (!host.dataset.opening && opening < timing.reveal) opening = undefined
          if (opening === undefined || opening >= timing.end) {
            introActive = false
            opening = undefined
          }
        }
        if (opening !== undefined || now - previous >= 1000 / 30 - 1) {
          // Rain runs faster during the opening and eases to ambient speed as it dissolves.
          const rate = opening === undefined ? .0006
            : .0006 + .0004 * (1 - smooth((opening - timing.reveal) / (timing.end - timing.reveal)))
          elapsed += previous ? Math.min(now - previous, 120) * rate : 0
          previous = now
          input.strength = Math.max(0, 1 - (now - lastMove) / 950)
          input.scroll += (scrollY - input.scroll) * .18
          try { renderer.render(elapsed, .16, opening, input) } catch { failed(); return }
        }
        frame = requestAnimationFrame(draw)
      }
      function schedule() {
        cancelAnimationFrame(frame)
        previous = 0
        if (!paused && inView && !document.hidden) frame = requestAnimationFrame(draw)
      }
      function label() {
        const label = paused ? 'Play background rain' : 'Pause background rain'
        control.setAttribute('aria-label', label)
        control.title = label
        control.dataset.paused = String(paused)
      }
      function resize() {
        renderer!.resize(1)
        const opening = introActive ? Math.max(0, (performance.now() - openingStarted) / 1000) : undefined
        renderer!.render(elapsed, .16, opening, input)
      }
      function attach() {
        if (signal.aborted) return
        const canvas = document.createElement('canvas')
        layer.appendChild(canvas)
        try {
          renderer = window.InfinityRain!.attach(canvas, { allowCanvas2D: false })
          timing = window.InfinityRain!.intro ?? timing
          openingStarted = performance.now()
          introActive = host.dataset.opening === 'pending'
          resize()
        }
        catch { failed(); return }
        if (host.dataset.opening === 'pending') host.dataset.opening = 'playing'
        layer.dataset.phase = 'ambient'
        control.disabled = false
        label()
        canvas.addEventListener('webglcontextlost', failed, { signal })
        observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule() })
        observer.observe(layer)
        control.addEventListener('click', () => { paused = !paused; label(); schedule() }, { signal })
        window.addEventListener('pointermove', event => {
          if (paused || event.pointerType === 'touch') return
          input.x = event.clientX
          input.y = event.clientY
          lastMove = performance.now()
        }, { passive: true, signal })
        window.addEventListener('resize', () => { try { resize() } catch { failed() } }, { signal })
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) showPage()
          schedule()
        }, { signal })
      }
      function loadRenderer() {
        if (window.InfinityRain) { attach(); return }
        script = document.createElement('script')
        script.src = '/rain/renderer.js'
        script.addEventListener('load', attach, { once: true, signal })
        script.addEventListener('error', failed, { once: true, signal })
        document.head.appendChild(script)
      }
      if (host.dataset.opening) {
        skipButton.addEventListener('click', skipIntro, { signal })
        window.addEventListener('keydown', event => {
          if (!host.dataset.opening) return
          if (event.key === 'Escape') skipIntro()
          else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') showPage()
        }, { signal, capture: true })
        window.addEventListener('hashchange', showPage, { signal })
        window.addEventListener('pagehide', showPage, { signal })
        window.addEventListener('scroll', () => { if (scrollY >= 8 && host.dataset.opening) showPage() }, { passive: true, signal })
      }
      loadRenderer()
    }
    preference()
    motion.addEventListener('change', preference)
    connection?.addEventListener('change', preference)
    return () => {
      cleanup()
      motion.removeEventListener('change', preference)
      connection?.removeEventListener('change', preference)
    }
  }, [])

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: prepareOpening }} />
      <div className="home-rain" aria-hidden="true" data-phase="poster" ref={field} />
      <button className="rain-control rain-skip" type="button" ref={skip}>Skip intro</button>
      <button id="rain-toggle" type="button" className="rain-control" disabled
        aria-label="Background rain loading" ref={playback}><span aria-hidden="true" /></button>
    </>
  )
}
