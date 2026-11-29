import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { AiUnavailableError, structureRecipeWithAI } from '@/lib/recipe-ai'

const StructureRequestSchema = z.object({
  transcript: z.string().trim().min(1).max(30000),
  language: z.enum(['en', 'hi', 'ta']),
})

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request)
    if (!user.isCook) {
      return NextResponse.json({ error: 'Confirm Become Chef before structuring recipes.' }, { status: 403 })
    }

    const parsedBody = StructureRequestSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      return NextResponse.json({ error: 'Transcript or language is invalid.' }, { status: 400 })
    }

    const { transcript, language } = parsedBody.data
    const recipe = await structureRecipeWithAI(transcript, language)
    return NextResponse.json({ recipe, original_transcript: transcript, provider: 'groq' })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof AiUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    console.error('Recipe structuring request failed:', error)
    return NextResponse.json({ error: 'Recipe structuring failed. Please try again.' }, { status: 502 })
  }
}
