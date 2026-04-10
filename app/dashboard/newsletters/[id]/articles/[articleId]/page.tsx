import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit, Image as ImageIcon } from 'lucide-react'
import { PublishArticleButton } from '@/components/newsletter/publish-article-button'

interface PageProps {
  params: Promise<{ id: string; articleId: string }>
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { id: newsletterId, articleId } = await params
  const supabase = await createClient()
  
  const { data: article, error } = await supabase
    .from('articles')
    .select('*')
    .eq('id', articleId)
    .single()

  if (error || !article) {
    notFound()
  }

  // Fetch images separately to handle column name variations
  const { data: rawImages } = await supabase
    .from('article_images')
    .select('*')
    .eq('article_id', articleId)
    .order('sort_order', { ascending: true })

  const sortedImages = (rawImages ?? []).map((img: Record<string, unknown>) => ({
    id: img.id as string,
    image_url: (img.image_url ?? img.url ?? '') as string,
    alt_text: (img.alt_text ?? null) as string | null,
    caption: (img.caption ?? null) as string | null,
    sort_order: (img.sort_order ?? 0) as number,
  }))

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link href={`/dashboard/newsletters/${newsletterId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Newsletter
          </Link>
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-foreground">{article.title}</h1>
              <StatusBadge status={article.status} />
            </div>
            {article.category && (
              <p className="text-muted-foreground">
                Category: {article.category}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <PublishArticleButton 
              articleId={article.id} 
              currentStatus={article.status}
              newsletterId={newsletterId}
            />
            <Button variant="outline" asChild>
              <Link href={`/dashboard/newsletters/${newsletterId}/articles/${articleId}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Cover Image */}
      {article.cover_image_url && (
        <Card className="border-border/50 mb-6 overflow-hidden">
          <div className="h-64">
            <img
              src={article.cover_image_url}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        </Card>
      )}

      {/* Excerpt */}
      {article.excerpt && (
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Excerpt</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground italic">{article.excerpt}</p>
          </CardContent>
        </Card>
      )}

      {/* AI Summary */}
      {article.ai_summary && (
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg">AI Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{article.ai_summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      <Card className="border-border/50 mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Content</CardTitle>
        </CardHeader>
        <CardContent>
          {article.content ? (
            <div className="prose prose-slate max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-foreground">
                {article.content}
              </pre>
            </div>
          ) : (
            <p className="text-muted-foreground italic">No content yet</p>
          )}
        </CardContent>
      </Card>

      {/* Images Gallery */}
      {sortedImages.length > 0 && (
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Images ({sortedImages.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {sortedImages.map((image: { id: string; image_url: string; alt_text: string | null; caption: string | null }) => (
                <div key={image.id} className="space-y-2">
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                    <img
                      src={image.image_url}
                      alt={image.alt_text || 'Article image'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {image.alt_text && (
                    <p className="text-xs text-muted-foreground">Alt: {image.alt_text}</p>
                  )}
                  {image.caption && (
                    <p className="text-xs text-foreground">{image.caption}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* SEO Info */}
      {(article.seo_title || article.seo_description || article.seo_keywords) && (
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg">SEO Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 text-sm">
              {article.seo_title && (
                <div>
                  <span className="font-medium text-muted-foreground">Title: </span>
                  <span className="text-foreground">{article.seo_title}</span>
                </div>
              )}
              {article.seo_description && (
                <div>
                  <span className="font-medium text-muted-foreground">Description: </span>
                  <span className="text-foreground">{article.seo_description}</span>
                </div>
              )}
              {article.seo_keywords && article.seo_keywords.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-muted-foreground">Keywords: </span>
                  {article.seo_keywords.map((keyword: string, i: number) => (
                    <span 
                      key={i}
                      className="px-2 py-0.5 bg-accent/10 text-accent-foreground rounded text-xs"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Created: </span>
              <span className="text-foreground">
                {new Date(article.created_at).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Updated: </span>
              <span className="text-foreground">
                {new Date(article.updated_at).toLocaleString()}
              </span>
            </div>
            {article.published_at && (
              <div>
                <span className="text-muted-foreground">Published: </span>
                <span className="text-foreground">
                  {new Date(article.published_at).toLocaleString()}
                </span>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Slug: </span>
              <span className="text-foreground font-mono text-xs">{article.slug}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    draft: 'bg-amber-100 text-amber-800',
    published: 'bg-emerald-100 text-emerald-800',
  }

  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${styles[status as keyof typeof styles] || styles.draft}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
