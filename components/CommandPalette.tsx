'use client'

import { useEffect, useRef, useState } from 'react'
import { Command, Search, X } from 'lucide-react'
import { profile, sections } from '@/lib/portfolio'

export default function CommandPalette({ resume, onOpen }: { resume: string | null, onOpen: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [rain, setRain] = useState({ label: 'Background rain', enabled: false })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (event.repeat) return
        if (dialog.current?.open) dialog.current.close()
        else trigger.current?.click()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  useEffect(() => {
    const control = document.getElementById('rain-toggle') as HTMLButtonElement | null
    if (!open || !control) return
    function sync() {
      setRain({ label: control!.getAttribute('aria-label')!, enabled: !control!.disabled })
    }
    const observer = new MutationObserver(sync)
    observer.observe(control, { attributes: true })
    sync()
    return () => observer.disconnect()
  }, [open])

  function show() {
    onOpen()
    setQuery('')
    setNotice('')
    setOpen(true)
    dialog.current?.showModal()
    input.current?.focus()
  }

  function keys(event: React.KeyboardEvent<HTMLDialogElement>) {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-command]:not(:disabled)'))
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (items.length) {
        const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? items.length - 1 : index - 1
        items[(next + items.length) % items.length].focus()
      }
    } else if (event.key === 'Enter' && event.target === input.current) {
      event.preventDefault()
      items[0]?.click()
    } else if (event.key === 'Tab') {
      const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('input,button:not(:disabled),a[href]'))
      const first = stops[0], last = stops[stops.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
  }

  const matches = (label: string) => label.toLowerCase().includes(query.trim().toLowerCase())
  const jumps = sections.filter(section => matches(section.label))
  const destinations = [
    { label: 'Open GitHub', url: profile.github },
    { label: 'Open LinkedIn', url: profile.linkedin },
    ...(resume ? [{ label: 'Download résumé', url: resume }] : []),
  ].filter(link => matches(link.label))
  const copy = matches('Copy email')
  const toggle = matches(rain.label)
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" ref={trigger} className="nav-button command-trigger" onClick={show}
        aria-label="Open command palette" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
        <Command size={16} aria-hidden="true" /><span>Commands</span>
      </button>
      <dialog ref={dialog} className="command-dialog" aria-labelledby="command-title" onKeyDown={keys}
        onClose={() => setOpen(false)} onClick={e => { if (e.target === dialog.current) close() }}>
        <div className="command-panel">
          <div className="command-heading"><h2 id="command-title">Commands</h2>
            <button type="button" aria-label="Close commands" onClick={close}><X size={19} /></button>
          </div>
          <label className="command-search"><Search size={18} aria-hidden="true" />
            <input ref={input} aria-label="Search commands" placeholder="Search commands…" value={query}
              onChange={e => { setQuery(e.target.value); setNotice('') }} />
          </label>
          <div className="command-list">
            {jumps.length > 0 && <h3>Jump to</h3>}
            {jumps.map(({ id, label }) => <a key={id} data-command href={`#${id}`} onClick={() => {
              close()
              document.getElementById(id)?.focus({ preventScroll: true })
            }}>{label}</a>)}
            {(copy || toggle || destinations.length > 0) && <h3>Actions</h3>}
            {copy && <button type="button" data-command onClick={async () => {
              try { await navigator.clipboard.writeText(profile.email); setNotice('Email copied.') }
              catch { setNotice(profile.email) }
            }}>Copy email</button>}
            {destinations.map(({ label, url }) => <a key={url} data-command href={url}
              target={url === resume ? undefined : '_blank'} rel="noopener noreferrer"
              download={url === resume} onClick={close}>{label}</a>)}
            {toggle && <button type="button" data-command disabled={!rain.enabled} onClick={() => {
              document.getElementById('rain-toggle')?.click()
            }}>{rain.label}</button>}
            {!jumps.length && !destinations.length && !copy && !toggle && <p>No matching commands.</p>}
          </div>
          <p className="command-status" role="status">{notice}</p>
        </div>
      </dialog>
    </>
  )
}
