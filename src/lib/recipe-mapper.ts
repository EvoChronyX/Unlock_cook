import type { RecipeData } from '@/lib/constants'
import { bayesianRating, trendScore } from '@/lib/ratings'

export interface RecipeRow {
  id: string
  title: string
  description: string
  language: 'en' | 'hi' | 'ta'
  category: string
  image_url: string | null
  audio_url: string | null
  original_transcript: string
  title_original: string | null
  prep_time: number | null
  cook_time: number | null
  servings: number | null
  tips: string[]
  created_at: string
  profiles: { display_name: string; avatar_url: string | null } | null
  ingredients: Array<{
    id: string
    name: string
    quantity: string | null
    unit: string | null
    note?: string | null
    audio_url: string | null
    display_order: number
  }>
  recipe_steps: Array<{
    step_number: number
    instruction: string
    duration?: string | null
    tip?: string | null
  }>
  reviews: Array<{
    id: string
    rating: number
    review_text: string
    language: 'en' | 'hi' | 'ta'
    created_at: string
    profiles: { display_name: string; avatar_url: string | null } | null
  }>
  cooking_sessions: Array<{ id: string }>
  analytics_events: Array<{ event_type: 'view' | 'share' }>
}

export function toRecipeData(row: RecipeRow): RecipeData {
  const ratings = row.reviews.map((review) => review.rating)
  const rating = ratings.length
    ? ratings.reduce((total, value) => total + value, 0) / ratings.length
    : 0
  const views = row.analytics_events.filter((event) => event.event_type === 'view').length
  const shares = row.analytics_events.filter((event) => event.event_type === 'share').length

  return {
    id: row.id,
    title: row.title,
    titleOriginal: row.title_original ?? undefined,
    description: row.description,
    language: row.language,
    category: row.category,
    cook: {
      name: row.profiles?.display_name || 'Suvai cook',
      avatar: row.profiles?.avatar_url || '/recipe-placeholder.svg',
      location: '',
    },
    prepTime: row.prep_time ?? 0,
    cookTime: row.cook_time ?? 0,
    servings: row.servings ?? 0,
    rating,
    reviewCount: ratings.length,
    cookedCount: row.cooking_sessions.length,
    viewCount: views,
    shareCount: shares,
    bayesianRating: bayesianRating(ratings.length, rating),
    trendScore: trendScore(row.cooking_sessions.length, ratings.length, shares, views),
    image: row.image_url || '/recipe-placeholder.svg',
    audioSampleUrl: row.audio_url ?? undefined,
    originalTranscript: row.original_transcript,
    ingredients: [...row.ingredients]
      .sort((a, b) => a.display_order - b.display_order)
      .map((ingredient) => ({
      id: ingredient.id,
      name: ingredient.name,
      quantity: ingredient.quantity || '',
      unit: ingredient.unit || '',
      note: ingredient.note ?? undefined,
      audioSampleUrl: ingredient.audio_url ?? undefined,
      })),
    steps: row.recipe_steps
      .sort((a, b) => a.step_number - b.step_number)
      .map((step) => ({
        stepNumber: step.step_number,
        instruction: step.instruction,
        duration: step.duration ?? undefined,
        tip: step.tip ?? undefined,
      })),
    tips: row.tips,
    reviews: row.reviews.map((review) => ({
      id: review.id,
      author: review.profiles?.display_name || 'Suvai user',
      avatar: review.profiles?.avatar_url || '/recipe-placeholder.svg',
      rating: review.rating,
      date: review.created_at,
      text: review.review_text,
      isSpoken: false,
      language: review.language,
    })),
    isDemo: false,
  }
}
