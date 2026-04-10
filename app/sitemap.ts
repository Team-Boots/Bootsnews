import type { MetadataRoute } from 'next'
import { createPublicClient } from '@/lib/supabase/public'

export const dynamic = 'force-dynamic'

const BASE_URL = 'https://bootsnews.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient()

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/articles`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  ]

  // Published newsletters
  const { data: newsletters } = await supabase
    .from('newsletters')
    .select('slug, updated_at')

  const newsletterPages: MetadataRoute.Sitemap = (newsletters ?? []).map((n) => ({
    url: `${BASE_URL}/${n.slug}`,
    lastModified: new Date(n.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // Published articles with newsletter slugs
  const { data: articles } = await supabase
    .from('articles')
    .select('slug, updated_at, newsletters!inner(slug)')

  const articlePages: MetadataRoute.Sitemap = (articles ?? []).map((a) => {
    const newsletter = a.newsletters as unknown as { slug: string }
    return {
      url: `${BASE_URL}/${newsletter.slug}/${a.slug}`,
      lastModified: new Date(a.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    }
  })

  return [...staticPages, ...newsletterPages, ...articlePages]
}
