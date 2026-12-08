import type { MetadataRoute } from 'next'
import { profile } from '@/lib/portfolio'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: profile.url }, { url: `${profile.url}/rain.html` }]
}
