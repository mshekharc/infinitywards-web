import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { validateContact } from '@/lib/contact'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid message' }, { status: 400 })
  }
  if (body.website) return NextResponse.json({ ok: true })
  const { name, email, message } = body
  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  const data = { name: name.trim(), email: email.trim(), message: message.trim() }
  const errors = validateContact(data)
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 400 })

  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { error } = await supabase.from('contact_messages').insert([data])
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
