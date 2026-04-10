import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty'
import { 
  ArrowLeft, 
  Edit, 
  Plus, 
  FileText, 
  MoreHorizontal,
  Eye,
  Trash2,
  GripVertical
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PublishNewsletterButton } from '@/components/newsletter/publish-button'
import { DeleteArticleButton } from '@/components/newsletter/delete-article-button'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function NewsletterDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: newsletter, error } = await supabase
    .from('newsletters')
    .select(`
      *,
      articles (
        id,
        title,
        excerpt,
        status,
        category,
        sort_order,
        created_at
      )
    `)
    .eq('id', id)
    .single()

  if (error || !newsletter) {
    notFound()
  }

  type ArticleRow = { id: string; title: string; excerpt: string | null; status: string; category: string | null; sort_order: number; created_at: string }
  const sortedArticles: ArticleRow[] = (newsletter.articles ?? []).sort((a: ArticleRow, b: ArticleRow) => a.sort_order - b.sort_order)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link href="/dashboard/newsletters">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Newsletters
          </Link>
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-foreground">{newsletter.title}</h1>
              <StatusBadge status={newsletter.status} />
            </div>
            <p className="text-muted-foreground">
              {newsletter.description || 'No description'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <PublishNewsletterButton 
              newsletterId={newsletter.id} 
              currentStatus={newsletter.status} 
            />
            <Button variant="outline" asChild>
              <Link href={`/dashboard/newsletters/${id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* SEO Info */}
      {(newsletter.seo_title || newsletter.seo_description || newsletter.seo_keywords) && (
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg">SEO Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 text-sm">
              {newsletter.seo_title && (
                <div>
                  <span className="font-medium text-muted-foreground">Title: </span>
                  <span className="text-foreground">{newsletter.seo_title}</span>
                </div>
              )}
              {newsletter.seo_description && (
                <div>
                  <span className="font-medium text-muted-foreground">Description: </span>
                  <span className="text-foreground">{newsletter.seo_description}</span>
                </div>
              )}
              {newsletter.seo_keywords && newsletter.seo_keywords.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-muted-foreground">Keywords: </span>
                  {newsletter.seo_keywords.map((keyword: string, i: number) => (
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

      {/* Articles Section */}
      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Articles</CardTitle>
            <CardDescription>
              {sortedArticles.length} article{sortedArticles.length !== 1 ? 's' : ''} in this newsletter
            </CardDescription>
          </div>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href={`/dashboard/newsletters/${id}/articles/new`}>
              <Plus className="mr-2 h-4 w-4" />
              Add Article
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {sortedArticles.length > 0 ? (
            <div className="space-y-3">
              {sortedArticles.map((article, index) => (
                <div
                  key={article.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <div className="text-muted-foreground cursor-move">
                    <GripVertical className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground">#{index + 1}</span>
                      <Link 
                        href={`/dashboard/newsletters/${id}/articles/${article.id}`}
                        className="font-medium text-foreground hover:text-accent truncate"
                      >
                        {article.title}
                      </Link>
                      <ArticleStatusBadge status={article.status} />
                    </div>
                    {article.excerpt && (
                      <p className="text-sm text-muted-foreground truncate">{article.excerpt}</p>
                    )}
                    {article.category && (
                      <span className="text-xs text-muted-foreground mt-1 inline-block">
                        {article.category}
                      </span>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/newsletters/${id}/articles/${article.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/newsletters/${id}/articles/${article.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DeleteArticleButton 
                        articleId={article.id} 
                        articleTitle={article.title}
                        newsletterId={id}
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No articles yet</EmptyTitle>
                <EmptyDescription>Add your first article to this newsletter</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href={`/dashboard/newsletters/${id}/articles/new`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Article
                  </Link>
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    draft: 'bg-amber-100 text-amber-800',
    published: 'bg-emerald-100 text-emerald-800',
    archived: 'bg-slate-100 text-slate-800',
  }

  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${styles[status as keyof typeof styles] || styles.draft}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

function ArticleStatusBadge({ status }: { status: string }) {
  const styles = {
    draft: 'bg-amber-50 text-amber-700 border-amber-200',
    published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded border ${styles[status as keyof typeof styles] || styles.draft}`}>
      {status}
    </span>
  )
}
