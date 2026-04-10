'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Link as LinkIcon,
  Heading1,
  Heading2,
  Quote,
  Sparkles
} from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
}

export function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const [improving, setImproving] = useState(false)

  function insertMarkdown(prefix: string, suffix: string = '') {
    const textarea = document.getElementById('content-editor') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end)
    
    const newText = 
      content.substring(0, start) + 
      prefix + 
      selectedText + 
      suffix + 
      content.substring(end)
    
    onChange(newText)
    
    // Reset cursor position
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(
        start + prefix.length, 
        start + prefix.length + selectedText.length
      )
    }, 0)
  }

  async function improveContent() {
    if (!content.trim()) {
      toast.error('Please write some content first')
      return
    }

    setImproving(true)
    try {
      const response = await fetch('/api/ai/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })

      if (!response.ok) throw new Error('Failed to improve content')

      const data = await response.json()
      onChange(data.improvedContent)
      toast.success('Content improved!')
    } catch {
      toast.error('Failed to improve content')
    } finally {
      setImproving(false)
    }
  }

  return (
    <TooltipProvider>
      <div className="border border-border rounded-lg overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-1 p-2 border-b border-border bg-muted/30 flex-wrap">
          <ToolbarButton 
            icon={<Heading1 className="h-4 w-4" />} 
            tooltip="Heading 1"
            onClick={() => insertMarkdown('# ')}
          />
          <ToolbarButton 
            icon={<Heading2 className="h-4 w-4" />} 
            tooltip="Heading 2"
            onClick={() => insertMarkdown('## ')}
          />
          <div className="w-px h-6 bg-border mx-1" />
          <ToolbarButton 
            icon={<Bold className="h-4 w-4" />} 
            tooltip="Bold"
            onClick={() => insertMarkdown('**', '**')}
          />
          <ToolbarButton 
            icon={<Italic className="h-4 w-4" />} 
            tooltip="Italic"
            onClick={() => insertMarkdown('*', '*')}
          />
          <div className="w-px h-6 bg-border mx-1" />
          <ToolbarButton 
            icon={<List className="h-4 w-4" />} 
            tooltip="Bullet List"
            onClick={() => insertMarkdown('- ')}
          />
          <ToolbarButton 
            icon={<ListOrdered className="h-4 w-4" />} 
            tooltip="Numbered List"
            onClick={() => insertMarkdown('1. ')}
          />
          <ToolbarButton 
            icon={<Quote className="h-4 w-4" />} 
            tooltip="Quote"
            onClick={() => insertMarkdown('> ')}
          />
          <ToolbarButton 
            icon={<LinkIcon className="h-4 w-4" />} 
            tooltip="Link"
            onClick={() => insertMarkdown('[', '](url)')}
          />
          <div className="flex-1" />
          <Button 
            type="button"
            variant="outline" 
            size="sm"
            onClick={improveContent}
            disabled={improving || !content.trim()}
            className="text-accent border-accent/50 hover:bg-accent/10"
          >
            {improving ? <Spinner className="mr-2 h-3 w-3" /> : <Sparkles className="mr-2 h-3 w-3" />}
            {improving ? 'Improving...' : 'AI Improve'}
          </Button>
        </div>

        {/* Editor */}
        <Textarea
          id="content-editor"
          value={content}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[400px] border-0 rounded-none focus-visible:ring-0 resize-none font-mono text-sm"
        />
      </div>
    </TooltipProvider>
  )
}

function ToolbarButton({ 
  icon, 
  tooltip, 
  onClick 
}: { 
  icon: React.ReactNode
  tooltip: string
  onClick: () => void 
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onClick}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  )
}
