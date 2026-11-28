import { describe, it, expect } from 'vitest'
import { SEED_RECIPES } from '@/lib/constants'
import { getRecipes } from '@/lib/recipes'

describe('Recipe Feed & Filter Logic', () => {
  it('contains exactly 6 seed recipes across Tamil, English, and Hindi', () => {
    expect(SEED_RECIPES.length).toBe(6)

    const tamilRecipes = SEED_RECIPES.filter((r) => r.language === 'ta')
    const englishRecipes = SEED_RECIPES.filter((r) => r.language === 'en')
    const hindiRecipes = SEED_RECIPES.filter((r) => r.language === 'hi')

    expect(tamilRecipes.length).toBe(2)
    expect(englishRecipes.length).toBe(2)
    expect(hindiRecipes.length).toBe(2)
  })

  it('filters recipes by language correctly', async () => {
    const tamilOnly = await getRecipes({ language: 'ta' })
    expect(tamilOnly.every((r) => r.language === 'ta')).toBe(true)
    expect(tamilOnly.length).toBe(2)

    const hindiOnly = await getRecipes({ language: 'hi' })
    expect(hindiOnly.every((r) => r.language === 'hi')).toBe(true)
    expect(hindiOnly.length).toBe(2)
  })

  it('filters recipes by search query', async () => {
    const searchRasam = await getRecipes({ search: 'rasam' })
    expect(searchRasam.length).toBeGreaterThan(0)
    expect(searchRasam[0].title.toLowerCase()).toContain('rasam')
  })

  it('sorts recipes by top_rated (Bayesian)', async () => {
    const topRated = await getRecipes({ sort: 'top_rated' })
    expect(topRated.length).toBe(6)
    for (let i = 0; i < topRated.length - 1; i++) {
      expect(topRated[i].bayesianRating).toBeGreaterThanOrEqual(topRated[i + 1].bayesianRating)
    }
  })
})
