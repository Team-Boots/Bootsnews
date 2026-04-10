'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

interface DeleteNewsletterButtonProps {
  newsletterId: string
  newsletterTitle: string
}

export function DeleteNewsletterButton({ newsletterId, newsletterTitle }: DeleteNewsletterButtonProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleDelete() {
    const { error } = await supabase
      .from('newsletters')
      .delete()
      .eq('id', newsletterId)

    if (error) {
      toast.error('Failed to delete newsletter')
      return
    }

    toast.success('Newsletter deleted')
    router.refresh()
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Newsletter</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete &quot;{newsletterTitle}&quot;? This action cannot be undone and will also delete all associated articles and images.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
