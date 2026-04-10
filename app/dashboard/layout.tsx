import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardSidebar } from '@/components/dashboard/sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Get profile data
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen bg-muted/30">
      <DashboardSidebar 
        userEmail={user.email} 
        userName={profile?.full_name || undefined}
      />
      <main className="flex-1 overflow-auto dashboard-content-glow">
        {children}
      </main>
    </div>
  )
}
