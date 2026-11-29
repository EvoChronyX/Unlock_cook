import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { z } from 'zod'
import { AiUnavailableError } from '@/lib/recipe-ai'

const ReviewTranscriptSchema = z.object({
  transcript: z.string().trim().min(1).max(5000),
  language: z.enum(['en', 'hi', 'ta']),
})

const ExtractedReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  rating_was_spoken: z.boolean(),
  review_text: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'hi', 'ta']),
})

export async function POST(request: NextRequest) {
  try {
    const body = ReviewTranscriptSchema.safeParse(await request.json())
    if (!body.success) {
      return NextResponse.json({ error: 'Review transcript or language is invalid.' }, { status: 400 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error('Spoken review extraction unavailable because GROQ_API_KEY is not configured.')
      throw new AiUnavailableError('Spoken review processing is unavailable right now. You can enter the review by typing.')
    }

    const groq = new Groq({ apiKey, timeout: 30000 })
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content: `Extract a 1-5 star rating and a concise review in the speaker's original language.
Do not invent a rating if none was spoken; return rating 5 only when no rating is stated and set rating_was_spoken to false so the user can confirm it.
Return JSON with rating, rating_was_spoken, review_text, and language (${body.data.language}).`,
        },
        { role: 'user', content: body.data.transcript },
      ],
      response_format: { type: 'json_object' },
      temperature: 0,
    })

    const text = completion.choices[0]?.message?.content
    if (!text) return NextResponse.json({ error: 'The AI provider returned no review.' }, { status: 502 })

    let json: unknown
    try {
      json = JSON.parse(text)
    } catch {
      return NextResponse.json({ error: 'The AI provider returned invalid review data.' }, { status: 502 })
    }
    const review = ExtractedReviewSchema.safeParse(json)
    if (!review.success) {
      console.error('AI review extraction response failed validation:', review.error.flatten())
      return NextResponse.json({ error: 'The AI provider returned an invalid review.' }, { status: 502 })
    }

    return NextResponse.json({ ...review.data, provider: 'groq' })
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    console.error('Spoken review extraction failed:', error)
    return NextResponse.json({ error: 'Spoken review processing failed.' }, { status: 502 })
  }
}
