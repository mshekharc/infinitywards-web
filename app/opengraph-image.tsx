import { ImageResponse } from 'next/og'
import { profile } from '@/lib/portfolio'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = `${profile.name} · ${profile.title}`

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      width: '100%', height: '100%', padding: '64px 76px', background: '#0a0a0f', color: '#e8e8f0',
      borderLeft: '14px solid #9a9cfb' }}>
      <div style={{ display: 'flex', fontSize: 34, color: '#9a9cfb' }}>∞ InfinityWards</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 88, letterSpacing: -4 }}>{profile.name}</div>
        <div style={{ fontSize: 42, color: '#a0a7b5' }}>{profile.title}</div>
      </div>
    </div>, size)
}
