'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Send, FileEdit } from 'lucide-react'
import { toast } from 'sonner'

interface PublishArticleButtonProps {
  articleId: string
  currentStatus: string
  newsletterId: string
}

export function PublishArticleButton({ articleId, currentStatus, newsletterId }: PublishArticleButtonProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleStatusChange(newStatus: 'draft' | 'published') {
    const updateData: Record<string, unknown> = { status: newStatus }
    
    if (newStatus === 'published') {
      updateData.published_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('articles')
      .update(updateData)
      .eq('id', articleId)

    if (error) {
      toast.error('Failed to update status')
      return
    }

    const messages = {
      draft: 'Moved to draft',
      published: 'Article published!',
    }
    
    toast.success(messages[newStatus])
    router.refresh()
  }

  if (currentStatus === 'published') {
    return (
      <Button variant="outline" onClick={() => handleStatusChange('draft')}>
        <FileEdit className="mr-2 h-4 w-4" />
        Unpublish
      </Button>
    )
  }

  return (
    <Button onClick={() => handleStatusChange('published')} className="bg-primary hover:bg-primary/90">
      <Send className="mr-2 h-4 w-4" />
      Publish
    </Button>
  )
}
