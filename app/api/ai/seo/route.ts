import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const seoSchema = z.object({
  title: z.string().describe('SEO optimized title, 50-60 characters'),
  description: z.string().describe('SEO meta description, 150-160 characters'),
  keywords: z.array(z.string()).describe('5-10 relevant keywords for the content'),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, description, type } = await request.json()

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const contentType = type === 'article' ? 'article' : 'newsletter'

    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({ schema: seoSchema }),
      prompt: `Generate SEO metadata for the following ${contentType}:

Title: ${title}
${description ? `Description/Content: ${description}` : ''}

Create:
1. An SEO-optimized title (50-60 characters) that includes the main topic and is compelling for search results
2. A meta description (150-160 characters) that summarizes the content and encourages clicks
3. 5-10 relevant keywords that help with search engine discovery and AI visibility

Focus on:
- Including primary keywords naturally
- Making the title and description compelling for both humans and search engines
- Selecting keywords that are relevant and have good search potential
- Optimizing for AI assistants and search engines like Google, Bing, and AI tools like ChatGPT`,
    })

    return NextResponse.json(result.output)
  } catch (error) {
    console.error('SEO generation error:', error)
    return NextResponse.json({ error: 'Failed to generate SEO metadata' }, { status: 500 })
  }
}
