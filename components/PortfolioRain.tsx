'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

type RainRenderer = {
  resize: (quality: number) => void
  render: (time: number, drift: number, opening?: number) => void
  dispose: () => void
}

declare global {
  interface Window {
    InfinityRain: { attach: (canvas: HTMLCanvasElement, options: { allowCanvas2D: boolean }) => RainRenderer }
  }
}

export default function PortfolioRain() {
  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const playback = useRef<HTMLButtonElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = root.current, layer = field.current, skipButton = skip.current, playButton = playback.current
    if (!ready || !host || !layer || !skipButton || !playButton) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const content = host.nextElementSibling
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    let intro = !document.hidden && !motion.matches && !location.hash && window.scrollY < 8 &&
      navigation?.type !== 'back_forward' && !!content && getComputedStyle(content).visibility === 'hidden'
    let paused = motion.matches
    let inView = false
    let needsResize = true
    let nextDrawAt = 0
    let frame = 0, previous = 0, time = 0, opening = 0, failed = false
    const canvas = document.createElement('canvas')
    layer.appendChild(canvas)
    let rain: RainRenderer
    try {
      rain = window.InfinityRain.attach(canvas, { allowCanvas2D: false })
    } catch {
      host.dataset.phase = 'off'
      layer.replaceChildren()
      return
    }

    function updatePhase() {
      host!.dataset.phase = intro ? 'intro' : 'ambient'
      const label = paused ? 'Play background rain' : 'Pause background rain'
      playButton!.title = label
      playButton!.setAttribute('aria-label', label)
      playButton!.dataset.paused = String(paused)
    }
    function stopOnError() {
      failed = true
      host!.dataset.phase = 'off'
      cancelAnimationFrame(frame)
    }
    function draw() {
      if (failed || document.hidden || !inView) return
      try {
        if (needsResize) {
          rain.resize(intro ? 1 : .8)
          needsResize = false
        }
        rain.render(time, .16, intro ? opening : undefined)
      }
      catch { stopOnError() }
    }
    function resize() {
      needsResize = true
      draw()
    }
    function showPage() {
      if (!intro || failed) return
      intro = false
      updatePhase()
      resize()
    }
    function skipIntro() {
      showPage()
      host!.closest('main')?.focus({ preventScroll: true })
    }
    function tick(now: number) {
      if (failed || paused || document.hidden || !inView) return
      const delta = previous ? (now - previous) / 1000 : 0
      // The background stays in motion at a lower frame rate while reading.
      if (intro || now + 1 >= nextDrawAt) {
        // Keep the 30 Hz cadence across fractional display refresh intervals.
        if (!intro) {
          const interval = 1000 / 30
          nextDrawAt = (now - nextDrawAt > interval ? now : nextDrawAt) + interval
        }
        previous = now
        time += Math.min(delta, .15) * (intro ? 1 : .60)
        if (intro) {
          opening += delta
          if (opening >= 3.76) {
            intro = false
            updatePhase()
            needsResize = true
          }
        }
        draw()
      }
      if (!failed) frame = requestAnimationFrame(tick)
    }
    function schedule() {
      cancelAnimationFrame(frame)
      previous = 0
      nextDrawAt = 0
      if (!document.hidden && inView && !failed) {
        if (paused) draw()
        else frame = requestAnimationFrame(tick)
      }
    }
    function toggle() {
      paused = !paused
      updatePhase()
      schedule()
    }
    function preference() {
      paused = motion.matches
      if (paused) showPage()
      if (!failed) updatePhase()
      schedule()
    }
    function visibility() {
      if (document.hidden) showPage()
      schedule()
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && intro) skipIntro()
    }
    updatePhase()
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (!inView) showPage()
      schedule()
    })
    observer.observe(layer)
    canvas.addEventListener('webglcontextlost', stopOnError)
    skipButton.addEventListener('click', skipIntro)
    playButton.addEventListener('click', toggle)
    motion.addEventListener('change', preference)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('resize', resize)
    window.addEventListener('hashchange', showPage)
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', stopOnError)
      skipButton.removeEventListener('click', skipIntro)
      playButton.removeEventListener('click', toggle)
      motion.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', resize)
      window.removeEventListener('hashchange', showPage)
      window.removeEventListener('keydown', key)
      rain.dispose()
      layer.replaceChildren()
      host.dataset.phase = 'waiting'
    }
  }, [ready])

  return (
    <div className="rain-effects" data-phase="waiting" ref={root}>
      <div className="home-rain" aria-hidden="true" ref={field} />
      <button className="rain-control rain-skip" type="button" ref={skip}>Skip intro</button>
      <button className="rain-control rain-playback" type="button" aria-label="Pause background rain" ref={playback}>
        <span aria-hidden="true" />
      </button>
      <Script src="/rain/renderer.js" onReady={() => setReady(true)}
        onError={() => { if (root.current) root.current.dataset.phase = 'off' }} />
    </div>
  )
}
