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

function getErrorMetadata(error: unknown): Record<string, unknown> {
  if (!(error instanceof Error)) return { errorType: typeof error }

  const metadata: Record<string, unknown> = {
    errorName: error.name,
    errorMessage: error.message
      .replace(/gsk_[A-Za-z0-9_-]+/g, '[REDACTED]')
      .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]'),
  }

  for (const key of ['status', 'code', 'requestID']) {
    if (key in error) {
      const value = Reflect.get(error, key)
      if (typeof value === 'string' || typeof value === 'number') metadata[key] = value
    }
  }

  return metadata
}

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID()
  const startedAt = Date.now()
  let stage = 'request_validation'
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b'

  const log = (
    level: 'info' | 'warn' | 'error',
    event: string,
    details: Record<string, unknown> = {}
  ) => {
    const message = JSON.stringify({
      event: `assistant_question.${event}`,
      requestId,
      timestamp: new Date().toISOString(),
      elapsedMs: Date.now() - startedAt,
      stage,
      ...details,
    })

    if (level === 'error') console.error(message)
    else if (level === 'warn') console.warn(message)
    else console.info(message)
  }

  log('info', 'request_started', { method: request.method })

  try {
    const parsedBody = QuestionSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      log('warn', 'request_validation_failed', {
        issues: parsedBody.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          code: issue.code,
          message: issue.message,
        })),
      })
      return NextResponse.json(
        { error: 'Recipe and question are required.', requestId },
        { status: 400 }
      )
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      log('error', 'groq_configuration_missing', { model })
      throw new AiUnavailableError('The cooking assistant is temporarily unavailable. Please try again later.')
    }

    const { recipeId, question, currentStep } = parsedBody.data
    log('info', 'request_validated', {
      recipeId,
      questionLength: question.length,
      currentStep: currentStep ?? null,
      groqApiKeyConfigured: true,
      model,
    })

    stage = 'supabase_client'
    const supabase = await createClient()
    stage = 'recipe_lookup'
    log('info', 'recipe_lookup_started', { recipeId })
    const { data: row, error } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('id', recipeId)
      .eq('status', 'published')
      .maybeSingle()
      .returns<RecipeRow | null>()

    if (error) {
      log('error', 'recipe_lookup_failed', {
        recipeId,
        databaseErrorCode: error.code,
        databaseErrorMessage: error.message,
      })
      return NextResponse.json(
        { error: 'Recipe context is temporarily unavailable.', requestId },
        { status: 503 }
      )
    }
    if (!row) {
      log('warn', 'published_recipe_not_found', { recipeId })
      return NextResponse.json({ error: 'Recipe not found.', requestId }, { status: 404 })
    }

    const step = currentStep
      ? row.recipe_steps.find((item) => item.step_number === currentStep)
      : undefined
    const systemPrompt = `You are a concise cooking helper. Use the supplied recipe as the source of truth.
If the recipe does not mention a fact, explicitly say "The cook did not mention this in the recipe." Then, if helpful, give separate advice labelled "General cooking advice:".
Never claim general advice or assumptions came from the cook. Never invent a recipe quantity or step. Keep the answer practical and short (2-4 sentences).
Recipe language: ${row.language}
Title: ${row.title}
Ingredients: ${row.ingredients.map((item) => `${item.quantity || ''} ${item.unit || ''} ${item.name}`.trim()).join('; ')}
Steps: ${row.recipe_steps.sort((a, b) => a.step_number - b.step_number).map((item) => `${item.step_number}. ${item.instruction}`).join('; ')}
Current step: ${step ? `${step.step_number}. ${step.instruction}` : 'not specified'}`

    stage = 'groq_completion'
    log('info', 'groq_request_started', {
      model,
      maxTokens: 400,
      systemPromptLength: systemPrompt.length,
      questionLength: question.length,
      ingredientCount: row.ingredients.length,
      stepCount: row.recipe_steps.length,
      currentStepFound: !!step,
    })
    const groq = new Groq({ apiKey, timeout: 30000 })
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question },
      ],
      temperature: 0.2,
      max_tokens: 400,
    })

    const answer = completion.choices[0]?.message?.content?.trim()
    const responseDetails = {
      model,
      choiceCount: completion.choices.length,
      finishReason: completion.choices[0]?.finish_reason ?? null,
      promptTokens: completion.usage?.prompt_tokens ?? null,
      completionTokens: completion.usage?.completion_tokens ?? null,
      totalTokens: completion.usage?.total_tokens ?? null,
      answerLength: answer?.length ?? 0,
      hasAnswer: !!answer,
    }

    if (!answer) {
      log('error', 'groq_empty_answer', responseDetails)
      return NextResponse.json(
        { error: 'The assistant returned no answer.', requestId },
        { status: 502 }
      )
    }

    log('info', 'request_completed', responseDetails)
    return NextResponse.json({ answer, provider: 'groq', requestId })
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      log('error', 'ai_unavailable', { ...getErrorMetadata(error), model })
      return NextResponse.json({ error: error.message, requestId }, { status: 503 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      log('error', 'supabase_configuration_error', getErrorMetadata(error))
      return NextResponse.json(
        { error: 'The cooking assistant needs Supabase configuration.', requestId },
        { status: 503 }
      )
    }
    log('error', 'request_failed', { ...getErrorMetadata(error), model })
    return NextResponse.json(
      { error: 'The cooking assistant is temporarily unavailable.', requestId },
      { status: 502 }
    )
  }
}
