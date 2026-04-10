'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function NewNewsletterPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatingSEO, setGeneratingSEO] = useState(false)
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [seoKeywords, setSeoKeywords] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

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

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error('You must be logged in')
      setLoading(false)
      return
    }

    const slug = generateSlug(title)
    const keywords = seoKeywords ? seoKeywords.split(',').map(k => k.trim()) : null

    const { data, error } = await supabase
      .from('newsletters')
      .insert({
        user_id: user.id,
        title: title.trim(),
        slug,
        description: description.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        seo_keywords: keywords,
        status: 'draft',
      })
      .select('id')
      .single()

    if (error) {
      toast.error('Failed to create newsletter')
      setLoading(false)
      return
    }

    toast.success('Newsletter created!')
    router.push(`/dashboard/newsletters/${data.id}`)
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link href="/dashboard/newsletters">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Newsletters
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground mb-2">Create Newsletter</h1>
        <p className="text-muted-foreground">
          Set up your new newsletter publication
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Give your newsletter a name and description</CardDescription>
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
            <Link href="/dashboard/newsletters">Cancel</Link>
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading && <Spinner className="mr-2" />}
            {loading ? 'Creating...' : 'Create Newsletter'}
          </Button>
        </div>
      </form>
    </div>
  )
}
