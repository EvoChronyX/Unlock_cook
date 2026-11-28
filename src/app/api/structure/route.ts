import { NextRequest, NextResponse } from 'next/server'
import { structureRecipeWithAI } from '@/lib/recipe-ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transcript, language = 'en' } = body

    if (!transcript || !transcript.trim()) {
      return NextResponse.json(
        { error: 'Spoken transcript is required for structuring' },
        { status: 400 }
      )
    }

    const { recipe, ambiguities, provider } = await structureRecipeWithAI(transcript, language)

    return NextResponse.json({
      recipe,
      ambiguities,
      provider,
    })
  } catch (error: any) {
    console.error('Structuring API error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to structure recipe' },
      { status: 500 }
    )
  }
}
