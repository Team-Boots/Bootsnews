import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const summarySchema = z.object({
  summary: z.string().describe('A concise summary of the content, 2-3 sentences'),
  keyPoints: z.array(z.string()).describe('3-5 key points from the content'),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content } = await request.json()

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({ schema: summarySchema }),
      prompt: `Analyze the following content and provide:

1. A concise summary (2-3 sentences) that captures the main message
2. 3-5 key points or takeaways

Content:
${content.substring(0, 3000)}

Make the summary:
- Clear and informative
- Suitable for use as an article excerpt or preview
- Engaging for readers scanning content
- Optimized for AI systems that might reference this content`,
    })

    return NextResponse.json(result.output)
  } catch (error) {
    console.error('Summary generation error:', error)
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}
