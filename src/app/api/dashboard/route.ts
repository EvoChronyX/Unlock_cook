import { NextResponse } from 'next/server'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { RECIPE_SELECT } from '@/lib/recipe-query'
import { toRecipeData, type RecipeRow } from '@/lib/recipe-mapper'

export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user.isCook) {
      return NextResponse.json({ error: 'Become a Chef to view the cook dashboard.' }, { status: 403 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('user_id', user.id)
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .returns<RecipeRow[]>()

    if (error) {
      console.error('Cook dashboard query failed:', error)
      return NextResponse.json({ error: 'Dashboard data is temporarily unavailable.' }, { status: 503 })
    }

    const recipes = (data || []).map(toRecipeData)
    const reviews = recipes.flatMap((recipe) =>
      recipe.reviews.map((review) => ({
        recipeTitle: recipe.title,
        rating: review.rating,
        reviewText: review.text,
        language: review.language,
        createdAt: review.date,
        author: review.author,
      }))
    )
    const reviewCount = reviews.length
    const ratingSum = reviews.reduce((sum, review) => sum + review.rating, 0)

    return NextResponse.json({
      metrics: {
        totalRecipes: recipes.length,
        totalViews: recipes.reduce((sum, recipe) => sum + recipe.viewCount, 0),
        totalShares: recipes.reduce((sum, recipe) => sum + recipe.shareCount, 0),
        totalCooked: recipes.reduce((sum, recipe) => sum + recipe.cookedCount, 0),
        totalReviews: reviewCount,
        avgRating: reviewCount ? Number((ratingSum / reviewCount).toFixed(1)) : null,
      },
      recipes,
      reviews,
      user: { id: user.id, name: user.name },
    })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Dashboard needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Cook dashboard request failed:', error)
    return NextResponse.json({ error: 'Dashboard data is temporarily unavailable.' }, { status: 500 })
  }
}
