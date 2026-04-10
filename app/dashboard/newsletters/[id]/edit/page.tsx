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
import { ArrowLeft, Sparkles, ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'

export default function EditNewsletterPage() {
  const params = useParams()
  const id = params.id as string
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [generatingSEO, setGeneratingSEO] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [seoKeywords, setSeoKeywords] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function loadNewsletter() {
      const { data, error } = await supabase
        .from('newsletters')
        .select('*')
        .eq('id', id)
        .single()

      if (error || !data) {
        toast.error('Newsletter not found')
        router.push('/dashboard/newsletters')
        return
      }

      setTitle(data.title)
      setDescription(data.description || '')
      setCoverImageUrl(data.cover_image_url || '')
      setSeoTitle(data.seo_title || '')
      setSeoDescription(data.seo_description || '')
      setSeoKeywords(data.seo_keywords?.join(', ') || '')
      setLoadingData(false)
    }

    loadNewsletter()
  }, [id, supabase, router])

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
      toast.success('Image uploaded!')
    } catch {
      toast.error('Failed to upload image')
    } finally {
      setUploadingImage(false)
    }
  }

  async function generateSEO() {
    if (!title) {
      toast.error('Please enter a title first')
      return
    }

    setGeneratingSEO(true)
    try {
      const response = await fetch('/api/ai/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          description,
          type: 'newsletter' 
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Please enter a title')
      return
    }

    setLoading(true)

    const keywords = seoKeywords ? seoKeywords.split(',').map(k => k.trim()) : null

    const { error } = await supabase
      .from('newsletters')
      .update({
        title: title.trim(),
        description: description.trim() || null,
        cover_image_url: coverImageUrl || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        seo_keywords: keywords,
      })
      .eq('id', id)

    if (error) {
      toast.error('Failed to update newsletter')
      setLoading(false)
      return
    }

    toast.success('Newsletter updated!')
    router.push(`/dashboard/newsletters/${id}`)
  }

  if (loadingData) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link href={`/dashboard/newsletters/${id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Newsletter
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground mb-2">Edit Newsletter</h1>
        <p className="text-muted-foreground">
          Update your newsletter settings
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Update your newsletter name and description</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="title">Newsletter Title *</FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g., Weekly Tech Digest"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea
                  id="description"
                  placeholder="What is this newsletter about?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Cover Image */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Cover Image</CardTitle>
            <CardDescription>Add a cover image for your newsletter</CardDescription>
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
                <p className="text-xs text-muted-foreground mt-1">
                  Separate keywords with commas
                </p>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href={`/dashboard/newsletters/${id}`}>Cancel</Link>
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
