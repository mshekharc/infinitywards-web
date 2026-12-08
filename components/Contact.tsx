'use client'

import { useRef, useState } from 'react'
import { contactFields, contactLimits, validateContact, type ContactField, type ContactFields } from '@/lib/contact'

const empty: ContactFields = { name: '', email: '', message: '' }

export default function Contact() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<Partial<ContactFields>>({})
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const submitting = useRef(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const invalid = validateContact(values)
    setErrors(invalid)
    const first = contactFields.find(field => invalid[field])
    if (first) {
      setStatus('Check the highlighted fields.')
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    submitting.current = true
    setSending(true)
    setStatus('Sending your message…')
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website: new FormData(form).get('website') }) })
      if (!response.ok) throw new Error()
      setValues(empty)
      setStatus('Message sent. I’ll get back to you at your email address.')
    } catch {
      setStatus('Your message could not be sent. Please try again.')
    } finally {
      submitting.current = false
      setSending(false)
    }
  }

  function props(field: ContactField) {
    return {
      id: `contact-${field}`, name: field, required: true, readOnly: sending, value: values[field],
      maxLength: contactLimits[field], 'aria-invalid': !!errors[field],
      'aria-describedby': errors[field] ? `error-${field}` : undefined,
      onChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const next = { ...values, [field]: event.target.value }
        setValues(next)
        setStatus('')
        if (errors[field]) setErrors({ ...errors, [field]: validateContact(next)[field] })
      },
      onBlur() {
        if (values[field]) setErrors(previous => ({ ...previous, [field]: validateContact(values)[field] }))
      },
    }
  }

  return (
    <section tabIndex={-1} id="contact" className="py-32 px-6">
      <div className="rain-scrim max-w-2xl mx-auto">
        <span className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--accent)' }}>Contact</span>
        <h2 className="text-4xl font-bold mt-3 mb-4">Let&apos;s talk</h2>
        <p className="mb-10" style={{ color: 'var(--muted)' }}>
          Have a project in mind, a question about networking, or just want to connect? Drop me a message.
        </p>
        <form onSubmit={submit} noValidate className="contact-form space-y-5">
          <div hidden><label htmlFor="contact-website">Website</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          {contactFields.map(field => <div key={field}>
            <label htmlFor={`contact-${field}`} className="block text-sm font-medium mb-1.5 capitalize">{field}</label>
            {field === 'message'
              ? <textarea rows={5} placeholder="What's on your mind?" {...props(field)} />
              : <input type={field === 'email' ? 'email' : 'text'} autoComplete={field}
                  placeholder={field === 'email' ? 'you@example.com' : 'Your name'} {...props(field)} />}
            {errors[field] && <p id={`error-${field}`} className="field-error">{errors[field]}</p>}
          </div>)}
          <button type="submit" aria-disabled={sending}
            className="px-6 py-3 rounded-lg text-sm font-medium" style={{ background: 'var(--accent-fill)', color: 'white' }}>
            {sending ? 'Sending…' : 'Send message'}
          </button>
          <p role="status" aria-live="polite" className="text-sm">{status}</p>
        </form>
      </div>
    </section>
  )
}
