import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createPublicClient } from '@/lib/supabase/public'

export const dynamic = 'force-dynamic'
import { Newspaper, ArrowRight } from 'lucide-react'

const BASE_URL = 'https://bootsnews.com'

interface PageProps {
  params: Promise<{ newsletterSlug: string }>
}

interface PublishedArticle {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image_url: string | null
  category: string | null
  published_at: string | null
  sort_order: number
}

async function getNewsletter(slug: string) {
  const supabase = createPublicClient()

  const { data: newsletter } = await supabase
    .from('newsletters')
    .select('id, title, slug, description, seo_title, seo_description, seo_keywords, cover_image_url')
    .eq('slug', slug)
    .single()

  if (!newsletter) return null

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, slug, excerpt, cover_image_url, category, published_at, sort_order')
    .eq('newsletter_id', newsletter.id)
    .order('sort_order', { ascending: true })

  return { newsletter, articles: (articles ?? []) as PublishedArticle[] }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { newsletterSlug } = await params
  const result = await getNewsletter(newsletterSlug)

  if (!result) {
    return { title: 'Newsletter Not Found' }
  }

  const { newsletter } = result
  const title = newsletter.seo_title || newsletter.title
  const description = newsletter.seo_description || newsletter.description || `Read ${newsletter.title} on Boots News`

  return {
    title,
    description,
    keywords: newsletter.seo_keywords || undefined,
    openGraph: {
      title,
      description,
      type: 'website',
      url: `${BASE_URL}/${newsletter.slug}`,
      images: newsletter.cover_image_url ? [{ url: newsletter.cover_image_url }] : [],
      siteName: 'Boots News',
    },
    alternates: {
      canonical: `${BASE_URL}/${newsletter.slug}`,
    },
  }
}

export default async function PublicNewsletterPage({ params }: PageProps) {
  const { newsletterSlug } = await params
  const result = await getNewsletter(newsletterSlug)

  if (!result) {
    notFound()
  }

  const { newsletter, articles } = result

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary">
              <Newspaper className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Boots News</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              href="/articles"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              All Articles
            </Link>
          </nav>
        </div>
      </header>

      {/* Newsletter Header */}
      <section className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-3">{newsletter.title}</h1>
        {newsletter.description && (
          <p className="text-lg text-muted-foreground mb-8">{newsletter.description}</p>
        )}

        {/* Articles Grid */}
        {articles.length > 0 ? (
          <div className="grid gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/${newsletter.slug}/${article.slug}`}
                className="group flex flex-col md:flex-row gap-4 p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:shadow-md transition-all"
              >
                {article.cover_image_url && (
                  <div className="md:w-48 md:h-32 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={article.cover_image_url}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {article.category && (
                    <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary mb-2">
                      {article.category}
                    </span>
                  )}
                  <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="text-muted-foreground text-sm line-clamp-2">{article.excerpt}</p>
                  )}
                  <div className="flex items-center gap-2 mt-3">
                    {article.published_at && (
                      <time className="text-xs text-muted-foreground">
                        {new Date(article.published_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    )}
                    <span className="text-xs text-primary flex items-center gap-1 ml-auto">
                      Read more <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No published articles yet.</p>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-4 mt-auto">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>
            <Link href="/" className="hover:text-foreground transition-colors">
              Boots News
            </Link>
            {' '}by{' '}
            <a
              href="https://agentboots.ai"
              className="hover:text-foreground transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Boots On The Ground AI
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
