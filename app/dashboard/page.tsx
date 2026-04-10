import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty'
import { Newspaper, FileText, Plus, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  // Get newsletters count
  const { count: newsletterCount } = await supabase
    .from('newsletters')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user?.id)

  // Get articles count
  const { count: articleCount } = await supabase
    .from('articles')
    .select('*, newsletters!inner(user_id)', { count: 'exact', head: true })
    .eq('newsletters.user_id', user?.id)

  // Get recent newsletters
  const { data: recentNewsletters } = await supabase
    .from('newsletters')
    .select('id, title, status, created_at')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })
    .limit(5)

  // Get profile for greeting
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user?.id)
    .single()

  const firstName = profile?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Welcome back, {firstName}
        </h1>
        <p className="text-muted-foreground">
          {"Here's what's happening with your newsletters"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          icon={<Newspaper className="h-5 w-5" />}
          label="Newsletters"
          value={newsletterCount || 0}
        />
        <StatsCard
          icon={<FileText className="h-5 w-5" />}
          label="Articles"
          value={articleCount || 0}
        />
        <Card className="border-border/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Quick Action</p>
                <p className="text-lg font-semibold text-foreground">Create Newsletter</p>
              </div>
              <Button asChild size="icon" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/dashboard/newsletters/new">
                  <Plus className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Newsletters */}
      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Newsletters</CardTitle>
            <CardDescription>Your latest newsletter projects</CardDescription>
          </div>
          <Button variant="outline" asChild className="bg-white text-foreground border-border hover:bg-white/90">
            <Link href="/dashboard/newsletters">
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentNewsletters && recentNewsletters.length > 0 ? (
            <div className="space-y-3">
              {recentNewsletters.map((newsletter) => (
                <Link
                  key={newsletter.id}
                  href={`/dashboard/newsletters/${newsletter.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Newspaper className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{newsletter.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(newsletter.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={newsletter.status} />
                </Link>
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No newsletters yet</EmptyTitle>
                <EmptyDescription>Create your first newsletter to get started</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/dashboard/newsletters/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Newsletter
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

function StatsCard({ 
  icon, 
  label, 
  value 
}: { 
  icon: React.ReactNode
  label: string
  value: number 
}) {
  return (
    <Card className="border-border/50">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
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
