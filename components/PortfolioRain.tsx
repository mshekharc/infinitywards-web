'use client'

import { useEffect, useRef } from 'react'

type Interaction = { x: number, y: number, strength: number, scroll: number }
type RainRenderer = {
  resize: (quality: number) => void
  render: (time: number, drift: number, opening: undefined, input: Interaction) => void
  dispose: () => void
}

declare global {
  interface Window {
    InfinityRain?: { attach: (canvas: HTMLCanvasElement, options: { allowCanvas2D: boolean }) => RainRenderer }
  }
}

export default function PortfolioRain() {
  const field = useRef<HTMLDivElement>(null)
  const playback = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const layer = field.current!, control = playback.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData: boolean } }).connection
    let cleanup = () => {}
    let paused = false

    function preference() {
      cleanup()
      const reason = motion.matches ? 'reduced motion' : connection?.saveData ? 'data saver' : ''
      control.disabled = true
      control.setAttribute('aria-label', reason ? `Rain off (${reason})` : 'Background rain loading')
      layer.dataset.phase = 'poster'
      if (reason) return

      const events = new AbortController()
      const { signal } = events
      let renderer: RainRenderer | undefined
      let observer: IntersectionObserver | undefined
      let script: HTMLScriptElement | undefined
      let idle = 0, timer = 0, frame = 0
      let inView = false, previous = 0, elapsed = 0, lastMove = -10000
      const input: Interaction = { x: 0, y: 0, strength: 0, scroll: scrollY }
      function stop() {
        events.abort()
        cancelAnimationFrame(frame)
        if (idle) window.cancelIdleCallback(idle)
        clearTimeout(timer)
        observer?.disconnect()
        script?.remove()
        renderer?.dispose()
        layer.replaceChildren()
      }
      cleanup = stop
      function failed() {
        stop()
        cleanup = () => {}
        layer.dataset.phase = 'poster'
        control.disabled = true
        control.setAttribute('aria-label', 'Background rain unavailable')
      }
      function draw(now: number) {
        if (!renderer || !inView || document.hidden || paused) return
        if (now - previous >= 1000 / 30 - 1) {
          elapsed += previous ? Math.min(now - previous, 120) * .0006 : 0
          previous = now
          input.strength = Math.max(0, 1 - (now - lastMove) / 950)
          input.scroll += (scrollY - input.scroll) * .18
          try { renderer.render(elapsed, .16, undefined, input) } catch { failed(); return }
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
        try { renderer?.resize(.8); renderer?.render(elapsed, .16, undefined, input) }
        catch { failed() }
      }
      function attach() {
        if (signal.aborted) return
        const canvas = document.createElement('canvas')
        layer.appendChild(canvas)
        try { renderer = window.InfinityRain!.attach(canvas, { allowCanvas2D: false }) }
        catch { failed(); return }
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
        window.addEventListener('resize', resize, { signal })
        document.addEventListener('visibilitychange', schedule, { signal })
        resize()
      }
      function loadRenderer() {
        if (window.InfinityRain) { attach(); return }
        script = document.createElement('script')
        script.src = '/rain/renderer.js'
        script.addEventListener('load', attach, { once: true, signal })
        script.addEventListener('error', failed, { once: true, signal })
        document.head.appendChild(script)
      }
      // Schedule after the first paint and give hydration priority over the atlas.
      frame = requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(loadRenderer, { timeout: 1800 })
        else timer = window.setTimeout(loadRenderer, 120)
      })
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
      <div className="home-rain" aria-hidden="true" data-phase="poster" ref={field} />
      <button id="rain-toggle" type="button" className="rain-control" disabled
        aria-label="Background rain loading" ref={playback}><span aria-hidden="true" /></button>
    </>
  )
}
