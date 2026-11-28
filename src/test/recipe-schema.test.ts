import { describe, it, expect } from 'vitest'
import { StructuredRecipeSchema } from '@/lib/recipe-ai'

describe('Structured Recipe Zod Schema', () => {
  it('validates a complete structured recipe object', () => {
    const sample = {
      title: 'Authentic Poondu Rasam',
      titleOriginal: 'பூண்டு ரசம்',
      description: 'Village garlic rasam',
      category: 'Traditional',
      prepTime: 10,
      cookTime: 15,
      servings: 4,
      ingredients: [
        { name: 'Country Tomatoes', quantity: '3', unit: 'pieces' },
        { name: 'Garlic cloves', quantity: '10', unit: 'cloves' },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Mash tomatoes in tamarind water.' },
        { stepNumber: 2, instruction: 'Splutter mustard and garlic.' },
      ],
      tips: ['Do not boil rasam hard.'],
      ambiguities: [],
    }

    const validated = StructuredRecipeSchema.safeParse(sample)
    expect(validated.success).toBe(true)
    if (validated.success) {
      expect(validated.data.title).toBe('Authentic Poondu Rasam')
      expect(validated.data.ingredients.length).toBe(2)
      expect(validated.data.steps.length).toBe(2)
    }
  })

  it('fails validation when title is missing or empty', () => {
    const invalid = {
      title: '',
      ingredients: [{ name: 'Salt', quantity: '1' }],
      steps: [{ stepNumber: 1, instruction: 'Cook it.' }],
    }

    const validated = StructuredRecipeSchema.safeParse(invalid)
    expect(validated.success).toBe(false)
  })

  it('applies default category and fallback numbers', () => {
    const minimal = {
      title: 'Simple Lemon Rice',
      ingredients: [{ name: 'Rice', quantity: '1' }],
      steps: [{ stepNumber: 1, instruction: 'Mix lemon and rice.' }],
    }

    const validated = StructuredRecipeSchema.safeParse(minimal)
    expect(validated.success).toBe(true)
    if (validated.success) {
      expect(validated.data.category).toBe('Traditional')
      expect(validated.data.prepTime).toBe(15)
      expect(validated.data.cookTime).toBe(20)
    }
  })
})
