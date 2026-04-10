'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Edit, Eye, GripVertical, MoreHorizontal } from 'lucide-react'
import { DeleteArticleButton } from '@/components/newsletter/delete-article-button'
import { ArticleStatusBadge } from '@/components/newsletter/article-status-badge'

interface ArticleListItemProps {
  article: {
    id: string
    title: string
    excerpt: string | null
    status: string
    category: string | null
  }
  newsletterId: string
  index: number
}

export function ArticleListItem({ article, newsletterId, index }: ArticleListItemProps) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors">
      <div className="text-muted-foreground cursor-move">
        <GripVertical className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-muted-foreground">#{index + 1}</span>
          <Link
            href={`/dashboard/newsletters/${newsletterId}/articles/${article.id}`}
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
            <a href={`/dashboard/newsletters/${newsletterId}/articles/${article.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              View
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={`/dashboard/newsletters/${newsletterId}/articles/${article.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </a>
          </DropdownMenuItem>
          <DeleteArticleButton
            articleId={article.id}
            articleTitle={article.title}
            newsletterId={newsletterId}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
