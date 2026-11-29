import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { z } from 'zod'
import { AiUnavailableError } from '@/lib/recipe-ai'
import { createClient } from '@/lib/supabase/server'
import { RECIPE_SELECT } from '@/lib/recipe-query'
import type { RecipeRow } from '@/lib/recipe-mapper'

const QuestionSchema = z.object({
  recipeId: z.string().uuid(),
  question: z.string().trim().min(1).max(2000),
  currentStep: z.number().int().positive().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const parsedBody = QuestionSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      return NextResponse.json({ error: 'Recipe and question are required.' }, { status: 400 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) throw new AiUnavailableError('The cooking assistant needs a GROQ_API_KEY.')

    const supabase = await createClient()
    const { data: row, error } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('id', parsedBody.data.recipeId)
      .eq('status', 'published')
      .maybeSingle()
      .returns<RecipeRow | null>()

    if (error) {
      console.error('Assistant recipe lookup failed:', error)
      return NextResponse.json({ error: 'Recipe context is temporarily unavailable.' }, { status: 503 })
    }
    if (!row) return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })

    const step = parsedBody.data.currentStep
      ? row.recipe_steps.find((item) => item.step_number === parsedBody.data.currentStep)
      : undefined
    const groq = new Groq({ apiKey, timeout: 30000 })
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content: `You are a concise cooking helper. Use the supplied recipe as the source of truth.
If the recipe does not mention a fact, explicitly say "The cook did not mention this in the recipe." Then, if helpful, give separate advice labelled "General cooking advice:".
Never claim general advice or assumptions came from the cook. Never invent a recipe quantity or step. Keep the answer practical and short (2-4 sentences).
Recipe language: ${row.language}
Title: ${row.title}
Ingredients: ${row.ingredients.map((item) => `${item.quantity || ''} ${item.unit || ''} ${item.name}`.trim()).join('; ')}
Steps: ${row.recipe_steps.sort((a, b) => a.step_number - b.step_number).map((item) => `${item.step_number}. ${item.instruction}`).join('; ')}
Current step: ${step ? `${step.step_number}. ${step.instruction}` : 'not specified'}`,
        },
        { role: 'user', content: parsedBody.data.question },
      ],
      temperature: 0.2,
      max_tokens: 300,
    })

    const answer = completion.choices[0]?.message?.content?.trim()
    if (!answer) return NextResponse.json({ error: 'The assistant returned no answer.' }, { status: 502 })
    return NextResponse.json({ answer, provider: 'groq' })
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'The cooking assistant needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Cooking assistant request failed:', error)
    return NextResponse.json({ error: 'The cooking assistant is temporarily unavailable.' }, { status: 502 })
  }
}
