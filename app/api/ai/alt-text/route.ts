import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const altTextSchema = z.object({
  altText: z.string().describe('Descriptive alt text for the image, 80-125 characters'),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { imageUrl } = await request.json()

    if (!imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 })
    }

    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({ schema: altTextSchema }),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Generate descriptive alt text for this image. The alt text should:
- Be 80-125 characters
- Describe the key visual elements
- Be useful for screen readers and accessibility
- Include relevant context for SEO
- Avoid starting with "Image of" or "Picture of"`,
            },
            {
              type: 'image',
              image: imageUrl,
            },
          ],
        },
      ],
    })

    return NextResponse.json(result.output)
  } catch (error) {
    console.error('Alt text generation error:', error)
    return NextResponse.json({ error: 'Failed to generate alt text' }, { status: 500 })
  }
}
