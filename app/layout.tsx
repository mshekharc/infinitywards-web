import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { profile } from '@/lib/portfolio'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })
const title = `${profile.name} · InfinityWards`
const description = 'Network Engineer & Builder exploring Cisco SD-WAN, network automation, homelab infrastructure, and multi-agent systems.'

export const metadata: Metadata = {
  title, description,
  metadataBase: new URL(profile.url),
  alternates: { canonical: '/' },
  authors: [{ name: profile.name }],
  openGraph: { title, description, url: profile.url, siteName: 'InfinityWards', locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        {process.env.VERCEL === '1' && <><Analytics /><SpeedInsights /></>}
      </body>
    </html>
  )
}
