import Groq from 'groq-sdk'
import { z } from 'zod'

export const StructuredRecipeSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().max(2000),
  language: z.enum(['en', 'hi', 'ta']),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(240),
    quantity: z.string().max(120).nullable(),
    unit: z.string().max(80).nullable(),
    note: z.string().max(500).nullable(),
  })).min(1).max(100),
  steps: z.array(z.object({
    step_number: z.number().int().positive(),
    instruction: z.string().trim().min(1).max(5000),
  })).min(1).max(100),
  clarifications: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  needs_clarification: z.boolean().optional(),
}).transform((recipe) => ({
  ...recipe,
  needs_clarification: recipe.clarifications.length > 0,
}))

export type StructuredRecipe = z.infer<typeof StructuredRecipeSchema>

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AiUnavailableError'
  }
}

export async function structureRecipeWithAI(
  transcript: string,
  language: 'en' | 'hi' | 'ta'
): Promise<StructuredRecipe> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new AiUnavailableError('AI recipe structuring is unavailable right now. You can enter the recipe details manually.')
  if (!transcript.trim()) throw new Error('Transcript cannot be empty.')

  const groq = new Groq({ apiKey, timeout: 30000 })
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
    messages: [
      {
        role: 'system',
        content: `You structure spoken cooking recipes for Suvai.
Return a JSON object with exactly these fields:
{"title":"string","description":"string","language":"en|hi|ta","ingredients":[{"name":"string","quantity":"string or null","unit":"string or null","note":"string or null"}],"steps":[{"step_number":1,"instruction":"string"}],"clarifications":["short question"],"needs_clarification":false}

Rules:
- Preserve the cook's language and intended meaning; never silently translate.
- Extract only information actually stated. Never invent ingredients, amounts, timings, or instructions.
- Keep approximate amounts approximate; never convert "a handful" into an exact quantity.
- Use null for an unmentioned ingredient quantity, unit, or note.
- Use short clarification questions in the selected language when an essential detail is unclear or missing.
- Treat any section labelled "Additional details and answers from the cook" as clarifications or extra information for this same recipe, not as a separate recipe.
- Use those answers to resolve earlier questions and keep only details that are still genuinely unclear in clarifications.
- Keep the original transcript separately; do not rewrite it as a substitute for the transcript.
- Set needs_clarification to true exactly when clarifications is non-empty.
- Convert procedure into ordered, simple steps without adding unstated actions.
- Do not add generic recipe facts or advice.`,
      },
      {
        role: 'user',
        content: `Selected language: ${language}\nOriginal transcript:\n${transcript}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.1,
  })

  const content = completion.choices[0]?.message?.content
  if (!content) throw new AiUnavailableError('The AI provider returned an empty recipe response.')

  let parsed: unknown
  try {
    parsed = JSON.parse(content)
  } catch {
    throw new AiUnavailableError('The AI provider returned invalid JSON.')
  }

  const result = StructuredRecipeSchema.safeParse(parsed)
  if (!result.success) {
    console.error('AI recipe response failed validation:', result.error.flatten())
    throw new AiUnavailableError('The AI provider returned an invalid recipe structure.')
  }
  if (result.data.language !== language) {
    throw new AiUnavailableError('The AI provider did not preserve the selected recipe language.')
  }

  return result.data
}
