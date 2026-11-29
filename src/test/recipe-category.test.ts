import { describe, expect, it } from 'vitest'
import { resolveCategoryFromSpeech } from '@/lib/recipe-category'

describe('recipe category speech recognition', () => {
  it.each([
    ['Breakfast', 'Breakfast'],
    ['Lunch', 'Lunch'],
    ['Dinner', 'Dinner'],
    ['Snacks', 'Snacks'],
    ['Others', 'Others'],
  ] as const)('resolves "%s"', (spoken, expected) => {
    expect(resolveCategoryFromSpeech(spoken)).toBe(expected)
  })

  it('uses Others when category speech is empty or unrecognized', () => {
    expect(resolveCategoryFromSpeech('')).toBe('Others')
    expect(resolveCategoryFromSpeech('not sure')).toBe('Others')
  })

  it('recognizes category names in Tamil and Hindi', () => {
    expect(resolveCategoryFromSpeech('காலை உணவு')).toBe('Breakfast')
    expect(resolveCategoryFromSpeech('दोपहर का खाना')).toBe('Lunch')
    expect(resolveCategoryFromSpeech('रात का खाना')).toBe('Dinner')
    expect(resolveCategoryFromSpeech('जलपान')).toBe('Snacks')
    expect(resolveCategoryFromSpeech('अन्य')).toBe('Others')
  })
})
