import Link from 'next/link'
import type { Metadata } from 'next'
import { createPublicClient } from '@/lib/supabase/public'

export const dynamic = 'force-dynamic'
import { Newspaper, ArrowRight } from 'lucide-react'

export const metadata: Metadata = {
  title: 'All Articles | Boots News',
  description: 'Read the latest articles on AI, proposals, and business automation from Boots On The Ground AI.',
  openGraph: {
    title: 'All Articles | Boots News',
    description: 'Read the latest articles on AI, proposals, and business automation from Boots On The Ground AI.',
    type: 'website',
    url: 'https://bootsnews.com/articles',
    siteName: 'Boots News',
  },
  alternates: {
    canonical: 'https://bootsnews.com/articles',
  },
}

interface ArticleWithNewsletter {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image_url: string | null
  category: string | null
  published_at: string | null
  newsletters: { title: string; slug: string }
}

export default async function ArticlesIndexPage() {
  const supabase = createPublicClient()

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, slug, excerpt, cover_image_url, category, published_at, newsletters!inner(title, slug)')
    .order('published_at', { ascending: false })

  const typedArticles = (articles ?? []) as unknown as ArticleWithNewsletter[]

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
        </div>
      </header>

      {/* Content */}
      <section className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-foreground mb-3">All Articles</h1>
        <p className="text-lg text-muted-foreground mb-8">
          The latest on AI, proposals, and business automation.
        </p>

        {typedArticles.length > 0 ? (
          <div className="grid gap-6">
            {typedArticles.map((article) => (
              <Link
                key={article.id}
                href={`/${article.newsletters.slug}/${article.slug}`}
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
                  <p className="text-xs text-muted-foreground mb-1">{article.newsletters.title}</p>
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
          <p className="text-muted-foreground">No published articles yet. Check back soon!</p>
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
