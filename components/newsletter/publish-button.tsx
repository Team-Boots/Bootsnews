'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Send, Archive, FileEdit } from 'lucide-react'
import { toast } from 'sonner'

interface PublishNewsletterButtonProps {
  newsletterId: string
  currentStatus: string
}

export function PublishNewsletterButton({ newsletterId, currentStatus }: PublishNewsletterButtonProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleStatusChange(newStatus: 'draft' | 'published' | 'archived') {
    const updateData: Record<string, unknown> = { status: newStatus }
    
    if (newStatus === 'published') {
      updateData.published_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('newsletters')
      .update(updateData)
      .eq('id', newsletterId)

    if (error) {
      toast.error('Failed to update status')
      return
    }

    const messages = {
      draft: 'Moved to draft',
      published: 'Newsletter published!',
      archived: 'Newsletter archived',
    }
    
    toast.success(messages[newStatus])
    router.refresh()
  }

  if (currentStatus === 'published') {
    return (
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => handleStatusChange('draft')}>
          <FileEdit className="mr-2 h-4 w-4" />
          Unpublish
        </Button>
        <Button variant="outline" onClick={() => handleStatusChange('archived')}>
          <Archive className="mr-2 h-4 w-4" />
          Archive
        </Button>
      </div>
    )
  }

  if (currentStatus === 'archived') {
    return (
      <Button variant="outline" onClick={() => handleStatusChange('draft')}>
        <FileEdit className="mr-2 h-4 w-4" />
        Restore to Draft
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
