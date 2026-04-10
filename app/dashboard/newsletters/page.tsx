import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty'
import { Plus, Newspaper, MoreHorizontal, Eye, Edit, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DeleteNewsletterButton } from '@/components/newsletter/delete-button'

export default async function NewslettersPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  const { data: newsletters } = await supabase
    .from('newsletters')
    .select(`
      id,
      title,
      description,
      status,
      cover_image_url,
      created_at,
      articles (id)
    `)
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Newsletters</h1>
          <p className="text-muted-foreground">
            Create and manage your newsletter publications
          </p>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/dashboard/newsletters/new">
            <Plus className="mr-2 h-4 w-4" />
            New Newsletter
          </Link>
        </Button>
      </div>

      {/* Newsletters Grid */}
      {newsletters && newsletters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {newsletters.map((newsletter) => (
            <Card key={newsletter.id} className="border-border/50 overflow-hidden group">
              {/* Cover Image */}
              <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                {newsletter.cover_image_url ? (
                  <img
                    src={newsletter.cover_image_url}
                    alt={newsletter.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Newspaper className="h-12 w-12 text-primary/30" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={newsletter.status} />
                </div>
              </div>
              
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-1">{newsletter.title}</CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/newsletters/${newsletter.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/newsletters/${newsletter.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DeleteNewsletterButton newsletterId={newsletter.id} newsletterTitle={newsletter.title} />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardDescription className="line-clamp-2">
                  {newsletter.description || 'No description'}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{newsletter.articles?.length || 0} articles</span>
                  <span>{new Date(newsletter.created_at).toLocaleDateString()}</span>
                </div>
                <Button asChild variant="outline" className="w-full mt-4">
                  <Link href={`/dashboard/newsletters/${newsletter.id}`}>
                    Manage Newsletter
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-border/50">
          <CardContent className="py-12">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No newsletters yet</EmptyTitle>
                <EmptyDescription>Create your first newsletter to start publishing content</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/dashboard/newsletters/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Newsletter
                  </Link>
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      )}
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
