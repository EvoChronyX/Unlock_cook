import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { AiUnavailableError, structureRecipeWithAI } from '@/lib/recipe-ai'

const StructureRequestSchema = z.object({
  transcript: z.string().trim().min(1).max(30000),
  language: z.enum(['en', 'hi', 'ta']),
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
  let stage = 'authentication'

  const log = (
    level: 'info' | 'warn' | 'error',
    event: string,
    details: Record<string, unknown> = {}
  ) => {
    const message = JSON.stringify({
      event: `recipe_structure.${event}`,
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
    const user = await getSessionUser(request)
    if (!user.isCook) {
      log('warn', 'chef_access_required')
      return NextResponse.json(
        { error: 'Confirm Become Chef before structuring recipes.', requestId },
        { status: 403 }
      )
    }

    const parsedBody = StructureRequestSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      log('warn', 'request_validation_failed', {
        issues: parsedBody.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          code: issue.code,
          message: issue.message,
        })),
      })
      return NextResponse.json(
        { error: 'Transcript or language is invalid.', requestId },
        { status: 400 }
      )
    }

    const { transcript, language } = parsedBody.data
    stage = 'ai_structuring'
    log('info', 'ai_request_started', {
      language,
      transcriptLength: transcript.length,
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      groqApiKeyConfigured: !!process.env.GROQ_API_KEY,
    })
    const recipe = await structureRecipeWithAI(transcript, language)
    log('info', 'request_completed', {
      titleLength: recipe.title.length,
      ingredientCount: recipe.ingredients.length,
      stepCount: recipe.steps.length,
      clarificationCount: recipe.clarifications.length,
    })
    return NextResponse.json({
      recipe,
      original_transcript: transcript,
      provider: 'groq',
      requestId,
    })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      log('warn', 'authentication_failed', getErrorMetadata(error))
      return NextResponse.json({ error: error.message, requestId }, { status: 401 })
    }
    if (error instanceof AiUnavailableError) {
      log('error', 'ai_unavailable', getErrorMetadata(error))
      return NextResponse.json({ error: error.message, requestId }, { status: 503 })
    }
    log('error', 'request_failed', getErrorMetadata(error))
    return NextResponse.json(
      { error: 'Recipe structuring failed. Please try again.', requestId },
      { status: 502 }
    )
  }
}
