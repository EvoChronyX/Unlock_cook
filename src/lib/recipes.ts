import { prisma } from './db'
import { SEED_RECIPES, RecipeData } from './constants'
import { bayesianRating, trendScore } from './ratings'

export interface RecipeFilterOptions {
  language?: string
  category?: string
  sort?: 'trending' | 'top_rated' | 'most_cooked' | 'recent'
  search?: string
  limit?: number
  offset?: number
}

/**
 * Retrieves recipes with fallback to SEED_RECIPES when database is not connected
 */
export async function getRecipes(options: RecipeFilterOptions = {}) {
  const { language, category, sort = 'trending', search, limit = 20, offset = 0 } = options

  try {
    const where: any = { isPublished: true }
    if (language && language !== 'all') where.language = language
    if (category && category !== 'All') where.category = category
    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    let orderBy: any = { trendScore: 'desc' }
    if (sort === 'top_rated') orderBy = { bayesianRating: 'desc' }
    if (sort === 'most_cooked') orderBy = { cookedCount: 'desc' }
    if (sort === 'recent') orderBy = { publishedAt: 'desc' }

    const dbRecipes = await prisma.recipe.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        profile: true,
        ingredients: true,
        steps: { orderBy: { stepNumber: 'asc' } },
        tips: true,
        reviews: { take: 5, orderBy: { createdAt: 'desc' }, include: { profile: true } },
      },
    })

    if (dbRecipes && dbRecipes.length > 0) {
      return dbRecipes
    }
  } catch (e) {
    // Database offline or unseeded, fall back to in-memory SEED_RECIPES
  }

  // In-memory fallback
  let list = [...SEED_RECIPES]
  if (language && language !== 'all') list = list.filter((r) => r.language === language)
  if (category && category !== 'All') list = list.filter((r) => r.category === category)
  if (search && search.trim()) {
    const q = search.toLowerCase()
    list = list.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
    )
  }

  if (sort === 'top_rated') list.sort((a, b) => b.bayesianRating - a.bayesianRating)
  else if (sort === 'most_cooked') list.sort((a, b) => b.cookedCount - a.cookedCount)
  else if (sort === 'trending') list.sort((a, b) => b.trendScore - a.trendScore)

  return list.slice(offset, offset + limit)
}

/**
 * Retrieves a single recipe by ID with fallback
 */
export async function getRecipeById(id: string) {
  try {
    const dbRecipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        profile: true,
        ingredients: true,
        steps: { orderBy: { stepNumber: 'asc' } },
        tips: true,
        recordings: true,
        reviews: { orderBy: { createdAt: 'desc' }, include: { profile: true } },
      },
    })

    if (dbRecipe) return dbRecipe
  } catch (e) {
    // Database offline fallback
  }

  return SEED_RECIPES.find((r) => r.id === id) || null
}
