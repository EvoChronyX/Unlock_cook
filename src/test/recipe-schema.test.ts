import { describe, it, expect } from 'vitest'
import { StructuredRecipeSchema } from '@/lib/recipe-ai'

describe('Structured Recipe Zod Schema', () => {
  const validRecipe = {
    title: 'Authentic Poondu Rasam',
    description: 'Village garlic rasam',
    language: 'ta',
    ingredients: [
      { name: 'Tomatoes', quantity: '3', unit: 'pieces', note: null },
      { name: 'Garlic', quantity: null, unit: null, note: null },
    ],
    steps: [
      { step_number: 1, instruction: 'Mash the tomatoes.' },
      { step_number: 2, instruction: 'Add garlic.' },
    ],
    clarifications: [],
    needs_clarification: false,
  }

  it('accepts a complete transcript-derived recipe', () => {
    expect(StructuredRecipeSchema.safeParse(validRecipe).success).toBe(true)
  })

  it('rejects invented or missing required structure instead of supplying defaults', () => {
    const invalid = { ...validRecipe, title: '', ingredients: [] }
    expect(StructuredRecipeSchema.safeParse(invalid).success).toBe(false)
  })

  it('accepts a complete recipe when the AI omits optional clarification metadata', () => {
    const response = { ...validRecipe }
    delete (response as Partial<typeof validRecipe>).needs_clarification
    delete (response as Partial<typeof validRecipe>).clarifications

    const parsed = StructuredRecipeSchema.safeParse(response)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.clarifications).toEqual([])
      expect(parsed.data.needs_clarification).toBe(false)
    }
  })

  it('derives clarification state from the questions the AI returns', () => {
    const response = {
      ...validRecipe,
      clarifications: ['How much salt should be added?'],
      needs_clarification: false,
    }

    const parsed = StructuredRecipeSchema.parse(response)
    expect(parsed.needs_clarification).toBe(true)
  })
})
