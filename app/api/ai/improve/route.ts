import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const improveSchema = z.object({
  improvedContent: z.string().describe('The improved version of the content'),
  suggestions: z.array(z.string()).describe('List of improvements made'),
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
      output: Output.object({ schema: improveSchema }),
      prompt: `Improve the following newsletter/article content while maintaining its original meaning and tone.

Original Content:
${content}

Improvements to make:
1. Fix any grammar and spelling errors
2. Improve sentence structure and flow
3. Enhance clarity and readability
4. Add better transitions between ideas
5. Strengthen the opening and closing
6. Make the content more engaging
7. Optimize for both human readers and AI systems

Important:
- Keep the same overall length and structure
- Maintain the author's voice and style
- Preserve all key information and points
- If the content uses Markdown formatting, preserve it

Provide the improved content and list the main improvements made.`,
    })

    return NextResponse.json(result.output)
  } catch (error) {
    console.error('Content improvement error:', error)
    return NextResponse.json({ error: 'Failed to improve content' }, { status: 500 })
  }
}
