import { describe, it, expect } from 'vitest'
import { toRecipeData, type RecipeRow } from '@/lib/recipe-mapper'

describe('Database recipe mapping', () => {
  it('maps persisted recipe details and derives ratings and activity from rows', () => {
    const row: RecipeRow = {
      id: 'recipe-1',
      title: 'Lemon Rice',
      title_original: null,
      description: 'A family recipe',
      language: 'en',
      category: 'Lunch',
      image_url: null,
      audio_url: 'https://storage.example/recording.webm',
      original_transcript: 'Cook rice and add lemon.',
      prep_time: 10,
      cook_time: 15,
      servings: 3,
      tips: ['Use cooled rice.'],
      created_at: '2026-11-29T00:00:00Z',
      profiles: { display_name: 'A Cook', avatar_url: null },
      ingredients: [
        { id: 'ing-2', name: 'Lemon', quantity: '1', unit: 'piece', audio_url: 'https://storage.example/lemon.webm', display_order: 1 },
        { id: 'ing-1', name: 'Rice', quantity: '2', unit: 'cups', audio_url: null, display_order: 0 },
      ],
      recipe_steps: [
        { step_number: 2, instruction: 'Add lemon.' },
        { step_number: 1, instruction: 'Cook rice.' },
      ],
      reviews: [
        {
          id: 'review-1',
          rating: 4,
          review_text: 'Tasty',
          language: 'en',
          created_at: '2026-11-29T01:00:00Z',
          profiles: { display_name: 'Reviewer', avatar_url: null },
        },
      ],
      cooking_sessions: [{ id: 'cook-1' }],
      analytics_events: [{ event_type: 'view' }, { event_type: 'share' }],
    }

    const recipe = toRecipeData(row)
    expect(recipe.title).toBe('Lemon Rice')
    expect(recipe.ingredients.map((item) => item.name)).toEqual(['Rice', 'Lemon'])
    expect(recipe.steps.map((item) => item.stepNumber)).toEqual([1, 2])
    expect(recipe.rating).toBe(4)
    expect(recipe.reviewCount).toBe(1)
    expect(recipe.cookedCount).toBe(1)
    expect(recipe.viewCount).toBe(1)
    expect(recipe.shareCount).toBe(1)
    expect(recipe.audioSampleUrl).toBe(row.audio_url)
    expect(recipe.ingredients[1].audioSampleUrl).toBe('https://storage.example/lemon.webm')
    expect(recipe.isDemo).toBe(false)
  })
})
