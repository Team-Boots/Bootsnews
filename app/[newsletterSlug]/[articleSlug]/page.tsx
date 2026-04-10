import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createPublicClient } from '@/lib/supabase/public'

export const dynamic = 'force-dynamic'
import { ArrowLeft, Newspaper } from 'lucide-react'

const BASE_URL = 'https://bootsnews.com'

interface PageProps {
  params: Promise<{ newsletterSlug: string; articleSlug: string }>
}

interface ArticleImage {
  id: string
  url: string
  alt_text: string | null
  caption: string | null
  sort_order: number
}

async function getArticle(newsletterSlug: string, articleSlug: string) {
  const supabase = createPublicClient()

  const { data: newsletter } = await supabase
    .from('newsletters')
    .select('id, title, slug, description')
    .eq('slug', newsletterSlug)
    .single()

  if (!newsletter) return null

  const { data: article } = await supabase
    .from('articles')
    .select(`
      *,
      images:article_images (
        id,
        url,
        alt_text,
        caption,
        sort_order
      )
    `)
    .eq('newsletter_id', newsletter.id)
    .eq('slug', articleSlug)
    .single()

  if (!article) return null

  return { newsletter, article }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { newsletterSlug, articleSlug } = await params
  const result = await getArticle(newsletterSlug, articleSlug)

  if (!result) {
    return { title: 'Article Not Found' }
  }

  const { newsletter, article } = result
  const title = article.seo_title || article.title
  const description = article.seo_description || article.excerpt || `Read ${article.title} on Boots News`
  const url = `${BASE_URL}/${newsletter.slug}/${article.slug}`

  return {
    title,
    description,
    keywords: article.seo_keywords || undefined,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: article.published_at || undefined,
      modifiedTime: article.updated_at || undefined,
      url,
      images: article.cover_image_url ? [{ url: article.cover_image_url }] : [],
      siteName: 'Boots News',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: article.cover_image_url ? [article.cover_image_url] : [],
    },
    alternates: {
      canonical: url,
    },
  }
}

export default async function PublicArticlePage({ params }: PageProps) {
  const { newsletterSlug, articleSlug } = await params
  const result = await getArticle(newsletterSlug, articleSlug)

  if (!result) {
    notFound()
  }

  const { newsletter, article } = result
  const sortedImages: ArticleImage[] = (article.images ?? []).sort(
    (a: ArticleImage, b: ArticleImage) => a.sort_order - b.sort_order
  )
  const url = `${BASE_URL}/${newsletter.slug}/${article.slug}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seo_title || article.title,
    description: article.seo_description || article.excerpt || undefined,
    image: article.cover_image_url || undefined,
    datePublished: article.published_at || undefined,
    dateModified: article.updated_at || undefined,
    author: {
      '@type': 'Organization',
      name: 'Boots On The Ground AI',
      url: 'https://agentboots.ai',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Boots News',
      url: BASE_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    keywords: article.seo_keywords?.join(', ') || undefined,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
              <Link
                href={`/${newsletter.slug}`}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {newsletter.title}
              </Link>
            </nav>
          </div>
        </header>

        {/* Article */}
        <article className="container mx-auto px-4 py-12 max-w-3xl">
          {/* Breadcrumb */}
          <Link
            href={`/${newsletter.slug}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {newsletter.title}
          </Link>

          {/* Title & Meta */}
          <header className="mb-8">
            {article.category && (
              <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary mb-4">
                {article.category}
              </span>
            )}
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="text-xl text-muted-foreground text-pretty">
                {article.excerpt}
              </p>
            )}
            {article.published_at && (
              <time
                dateTime={article.published_at}
                className="block mt-4 text-sm text-muted-foreground"
              >
                {new Date(article.published_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            )}
          </header>

          {/* Cover Image */}
          {article.cover_image_url && (
            <div className="mb-10 rounded-xl overflow-hidden">
              <img
                src={article.cover_image_url}
                alt={article.cover_image_alt || article.title}
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {/* Content */}
          {article.content && (
            <div className="prose prose-lg prose-slate max-w-none mb-10">
              <div dangerouslySetInnerHTML={{ __html: article.content }} />
            </div>
          )}

          {/* Image Gallery */}
          {sortedImages.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-semibold text-foreground mb-4">Images</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedImages.map((image) => (
                  <figure key={image.id} className="space-y-2">
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      <img
                        src={image.url}
                        alt={image.alt_text || 'Article image'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {image.caption && (
                      <figcaption className="text-sm text-muted-foreground">
                        {image.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Keywords */}
          {article.seo_keywords && article.seo_keywords.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap mb-10">
              {article.seo_keywords.map((keyword: string, i: number) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Footer */}
        <footer className="border-t border-border/50 py-8 px-4">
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
    </>
  )
}
