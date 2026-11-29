import { NextRequest, NextResponse } from 'next/server'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { RECIPE_SELECT } from '@/lib/recipe-query'
import { toRecipeData, type RecipeRow } from '@/lib/recipe-mapper'

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request)
    const supabase = await createClient()
    const { data: saved, error: savedError } = await supabase
      .from('saved_recipes')
      .select('recipe_id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (savedError) {
      console.error('Saved recipe lookup failed:', savedError)
      return NextResponse.json({ error: 'Saved recipes are temporarily unavailable.' }, { status: 503 })
    }
    if (!saved.length) return NextResponse.json({ recipes: [] })

    const { data: rows, error: recipesError } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .in('id', saved.map((item) => item.recipe_id))
      .eq('status', 'published')
      .returns<RecipeRow[]>()

    if (recipesError) {
      console.error('Saved recipe details lookup failed:', recipesError)
      return NextResponse.json({ error: 'Saved recipes are temporarily unavailable.' }, { status: 503 })
    }

    const recipesById = new Map((rows || []).map((row) => [row.id, toRecipeData(row)]))
    const recipes = saved
      .map((item) => recipesById.get(item.recipe_id))
      .filter((recipe) => recipe !== undefined)
    return NextResponse.json({ recipes })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Saved recipes need Supabase configuration.' }, { status: 503 })
    }
    console.error('Saved recipe request failed:', error)
    return NextResponse.json({ error: 'Saved recipes are temporarily unavailable.' }, { status: 500 })
  }
}
