export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Newsletter {
  id: string
  user_id: string
  title: string
  slug: string
  description: string | null
  cover_image_url: string | null
  status: 'draft' | 'published' | 'archived'
  seo_title: string | null
  seo_description: string | null
  seo_keywords: string[] | null
  published_at: string | null
  created_at: string
  updated_at: string
  articles?: Article[]
}

export interface Article {
  id: string
  newsletter_id: string
  title: string
  slug: string
  content: string | null
  excerpt: string | null
  cover_image_url: string | null
  category: string | null
  status: 'draft' | 'published'
  seo_title: string | null
  seo_description: string | null
  seo_keywords: string[] | null
  ai_summary: string | null
  sort_order: number
  published_at: string | null
  created_at: string
  updated_at: string
  images?: ArticleImage[]
}

export interface ArticleImage {
  id: string
  article_id: string
  image_url: string
  alt_text: string | null
  caption: string | null
  sort_order: number
  created_at: string
}

export interface SEOMetadata {
  title: string
  description: string
  keywords: string[]
}

export interface AIContentSuggestion {
  improvedContent: string
  suggestions: string[]
}

export interface AISummary {
  summary: string
  keyPoints: string[]
}
