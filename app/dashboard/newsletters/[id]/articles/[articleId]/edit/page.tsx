'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { ArrowLeft, Sparkles, ImagePlus, X, Wand2 } from 'lucide-react'
import { toast } from 'sonner'
import { RichTextEditor } from '@/components/editor/rich-text-editor'
import { ImageGallery } from '@/components/editor/image-gallery'

export default function EditArticlePage() {
  const params = useParams()
  const newsletterId = params.id as string
  const articleId = params.articleId as string
  
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [category, setCategory] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [images, setImages] = useState<Array<{ url: string; alt: string; caption: string }>>([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [generatingSEO, setGeneratingSEO] = useState(false)
  const [generatingSummary, setGeneratingSummary] = useState(false)
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [seoKeywords, setSeoKeywords] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function loadArticle() {
      const { data, error } = await supabase
        .from('articles')
        .select(`
          *,
          images:article_images (
            id,
            image_url,
            alt_text,
            caption,
            sort_order
          )
        `)
        .eq('id', articleId)
        .single()

      if (error || !data) {
        toast.error('Article not found')
        router.push(`/dashboard/newsletters/${newsletterId}`)
        return
      }

      setTitle(data.title)
      setContent(data.content || '')
      setExcerpt(data.excerpt || '')
      setCategory(data.category || '')
      setCoverImageUrl(data.cover_image_url || '')
      setSeoTitle(data.seo_title || '')
      setSeoDescription(data.seo_description || '')
      setSeoKeywords(data.seo_keywords?.join(', ') || '')
      setAiSummary(data.ai_summary || '')
      
      // Load images
      const loadedImages = (data.images || [])
        .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
        .map((img: { image_url: string; alt_text: string | null; caption: string | null }) => ({
          url: img.image_url,
          alt: img.alt_text || '',
          caption: img.caption || '',
        }))
      setImages(loadedImages)
      
      setLoadingData(false)
    }

    loadArticle()
  }, [articleId, newsletterId, supabase, router])

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) throw new Error('Upload failed')

      const data = await response.json()
      setCoverImageUrl(data.url)
      toast.success('Cover image uploaded!')
    } catch {
      toast.error('Failed to upload image')
    } finally {
      setUploadingImage(false)
    }
  }

  async function generateSEO() {
    if (!title || !content) {
      toast.error('Please enter a title and content first')
      return
    }

    setGeneratingSEO(true)
    try {
      const response = await fetch('/api/ai/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          description: content.substring(0, 500),
          type: 'article' 
        }),
      })

      if (!response.ok) throw new Error('Failed to generate SEO')

      const data = await response.json()
      setSeoTitle(data.title)
      setSeoDescription(data.description)
      setSeoKeywords(data.keywords.join(', '))
      toast.success('SEO metadata generated!')
    } catch {
      toast.error('Failed to generate SEO metadata')
    } finally {
      setGeneratingSEO(false)
    }
  }

  async function generateSummary() {
    if (!content) {
      toast.error('Please enter content first')
      return
    }

    setGeneratingSummary(true)
    try {
      const response = await fetch('/api/ai/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })

      if (!response.ok) throw new Error('Failed to generate summary')

      const data = await response.json()
      setAiSummary(data.summary)
      toast.success('AI summary generated!')
    } catch {
      toast.error('Failed to generate summary')
    } finally {
      setGeneratingSummary(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Please enter a title')
      return
    }

    setLoading(true)

    const keywords = seoKeywords ? seoKeywords.split(',').map(k => k.trim()) : null

    const { error } = await supabase
      .from('articles')
      .update({
        title: title.trim(),
        content: content || null,
        excerpt: excerpt.trim() || null,
        cover_image_url: coverImageUrl || null,
        category: category.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        seo_keywords: keywords,
        ai_summary: aiSummary || null,
      })
      .eq('id', articleId)

    if (error) {
      toast.error('Failed to update article')
      setLoading(false)
      return
    }

    // Update images - delete existing and insert new
    await supabase
      .from('article_images')
      .delete()
      .eq('article_id', articleId)

    if (images.length > 0) {
      const imageData = images.map((img, index) => ({
        article_id: articleId,
        image_url: img.url,
        alt_text: img.alt || null,
        caption: img.caption || null,
        sort_order: index,
      }))

      await supabase.from('article_images').insert(imageData)
    }

    toast.success('Article updated!')
    router.push(`/dashboard/newsletters/${newsletterId}/articles/${articleId}`)
  }

  if (loadingData) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link href={`/dashboard/newsletters/${newsletterId}/articles/${articleId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Article
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground mb-2">Edit Article</h1>
        <p className="text-muted-foreground">
          Update your article content and settings
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Article Details</CardTitle>
            <CardDescription>Basic information about your article</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="title">Article Title *</FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g., The Future of AI in Marketing"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="category">Category</FieldLabel>
                <Input
                  id="category"
                  placeholder="e.g., Technology, Marketing, News"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="excerpt">Excerpt</FieldLabel>
                <Textarea
                  id="excerpt"
                  placeholder="A brief summary of your article..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={2}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Cover Image */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Cover Image</CardTitle>
            <CardDescription>The main image for your article</CardDescription>
          </CardHeader>
          <CardContent>
            {coverImageUrl ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden">
                <img
                  src={coverImageUrl}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => setCoverImageUrl('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">
                  {uploadingImage ? 'Uploading...' : 'Click to upload cover image'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
              </label>
            )}
          </CardContent>
        </Card>

        {/* Content Editor */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>Write your article content</CardDescription>
          </CardHeader>
          <CardContent>
            <RichTextEditor 
              content={content} 
              onChange={setContent}
              placeholder="Start writing your article..."
            />
          </CardContent>
        </Card>

        {/* Image Gallery */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Article Images</CardTitle>
            <CardDescription>Add images to your article with AI-generated alt text</CardDescription>
          </CardHeader>
          <CardContent>
            <ImageGallery images={images} onChange={setImages} />
          </CardContent>
        </Card>

        {/* AI Summary */}
        <Card className="border-border/50 mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>AI Summary</CardTitle>
              <CardDescription>Auto-generate a summary of your content</CardDescription>
            </div>
            <Button 
              type="button" 
              variant="outline" 
              onClick={generateSummary}
              disabled={generatingSummary || !content}
            >
              {generatingSummary ? <Spinner className="mr-2" /> : <Wand2 className="mr-2 h-4 w-4" />}
              {generatingSummary ? 'Generating...' : 'Generate Summary'}
            </Button>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="AI-generated summary will appear here..."
              value={aiSummary}
              onChange={(e) => setAiSummary(e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>

        {/* SEO Settings */}
        <Card className="border-border/50 mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>SEO & AI Visibility</CardTitle>
              <CardDescription>Optimize for search engines and AI discovery</CardDescription>
            </div>
            <Button 
              type="button" 
              variant="outline" 
              onClick={generateSEO}
              disabled={generatingSEO || !title}
            >
              {generatingSEO ? <Spinner className="mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {generatingSEO ? 'Generating...' : 'Generate with AI'}
            </Button>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="seoTitle">SEO Title</FieldLabel>
                <Input
                  id="seoTitle"
                  placeholder="Optimized title for search engines"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="seoDescription">SEO Description</FieldLabel>
                <Textarea
                  id="seoDescription"
                  placeholder="A compelling description for search results"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  rows={2}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="seoKeywords">Keywords</FieldLabel>
                <Input
                  id="seoKeywords"
                  placeholder="keyword1, keyword2, keyword3"
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href={`/dashboard/newsletters/${newsletterId}/articles/${articleId}`}>Cancel</Link>
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading && <Spinner className="mr-2" />}
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
