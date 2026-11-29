import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { RECIPE_SELECT } from '@/lib/recipe-query'
import { toRecipeData, type RecipeRow } from '@/lib/recipe-mapper'

const PublishRecipeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  title_original: z.string().max(160).optional(),
  description: z.string().max(2000).default(''),
  language: z.enum(['en', 'hi', 'ta']),
  original_transcript: z.string().trim().min(1).max(30000),
  category: z.string().trim().min(1).max(60).default('Others'),
  prep_time: z.number().int().min(0).nullable().optional(),
  cook_time: z.number().int().min(0).nullable().optional(),
  servings: z.number().int().positive().nullable().optional(),
  tips: z.array(z.string().max(1000)).max(30).default([]),
  audio_key: z.string().max(500).optional(),
  image_key: z.string().max(500).optional(),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(240),
    quantity: z.string().max(120).nullable().optional(),
    unit: z.string().max(80).nullable().optional(),
    note: z.string().max(500).nullable().optional(),
    audio_key: z.string().max(500).optional(),
  })).min(1).max(100),
  steps: z.array(z.object({
    step_number: z.number().int().positive(),
    instruction: z.string().trim().min(1).max(5000),
    duration: z.string().max(100).optional(),
    tip: z.string().max(1000).optional(),
  })).min(1).max(100),
})

const sortOptions = ['recent', 'top_rated', 'most_cooked', 'trending'] as const

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const params = request.nextUrl.searchParams
    const language = params.get('lang')
    const category = params.get('cat')
    const sort = params.get('sort') || 'recent'
    const search = params.get('search')?.trim().toLocaleLowerCase()
    const limit = Math.min(Math.max(Number(params.get('limit') || 20), 1), 100)
    const offset = Math.max(Number(params.get('offset') || 0), 0)

    if (language && !['all', 'en', 'hi', 'ta'].includes(language)) {
      return NextResponse.json({ error: 'Unsupported language filter.' }, { status: 400 })
    }
    if (!sortOptions.includes(sort as typeof sortOptions[number])) {
      return NextResponse.json({ error: 'Unsupported recipe sort order.' }, { status: 400 })
    }

    let query = supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(1000)

    if (language && language !== 'all') query = query.eq('language', language)
    if (category && category !== 'All') query = query.eq('category', category)

    const { data, error } = await query.returns<RecipeRow[]>()
    if (error) {
      console.error('Recipe list query failed:', error)
      return NextResponse.json({ error: 'Recipes are temporarily unavailable.' }, { status: 503 })
    }

    let recipes = (data || []).map(toRecipeData)
    if (search) {
      recipes = recipes.filter((recipe) =>
        recipe.title.toLocaleLowerCase().includes(search) ||
        recipe.description.toLocaleLowerCase().includes(search) ||
        recipe.cook.name.toLocaleLowerCase().includes(search) ||
        recipe.ingredients.some((ingredient) => ingredient.name.toLocaleLowerCase().includes(search))
      )
    }

    if (sort === 'top_rated') {
      recipes.sort((a, b) => b.bayesianRating - a.bayesianRating)
    } else if (sort === 'most_cooked') {
      recipes.sort((a, b) => b.cookedCount - a.cookedCount)
    } else if (sort === 'trending') {
      recipes.sort((a, b) => b.trendScore - a.trendScore)
    }

    return NextResponse.json({
      recipes: recipes.slice(offset, offset + limit),
      total: recipes.length,
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Recipe browsing needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Recipe list request failed:', error)
    return NextResponse.json({ error: 'Recipes are temporarily unavailable.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request)
    if (!user.isCook) {
      return NextResponse.json({ error: 'Confirm Become Chef before publishing recipes.' }, { status: 403 })
    }

    const parsedBody = PublishRecipeSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      return NextResponse.json({ error: 'Recipe details are invalid.', details: parsedBody.error.flatten() }, { status: 400 })
    }

    const body = parsedBody.data
    const expectedPrefix = `${user.id}/${body.id}/`
    const mediaKeys = [
      body.audio_key,
      body.image_key,
      ...body.ingredients.map((ingredient) => ingredient.audio_key),
    ]
    if (mediaKeys.some((key) => key && !key.startsWith(expectedPrefix))) {
      return NextResponse.json({ error: 'Uploaded media must belong to this recipe and account.' }, { status: 400 })
    }

    const supabase = await createClient()
    const audioUrl = body.audio_key
      ? supabase.storage.from('recipe-audio').getPublicUrl(body.audio_key).data.publicUrl
      : null
    const imageUrl = body.image_key
      ? supabase.storage.from('recipe-images').getPublicUrl(body.image_key).data.publicUrl
      : null

    const { data: recipeId, error } = await supabase.rpc('publish_recipe', {
      payload: {
        id: body.id,
        title: body.title,
        title_original: body.title_original,
        description: body.description,
        language: body.language,
        original_transcript: body.original_transcript,
        audio_url: audioUrl,
        image_url: imageUrl,
        category: body.category,
        prep_time: body.prep_time,
        cook_time: body.cook_time,
        servings: body.servings,
        tips: body.tips,
        ingredients: body.ingredients.map((ingredient, index) => ({
          name: ingredient.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          note: ingredient.note,
          audio_url: ingredient.audio_key
            ? supabase.storage.from('recipe-audio').getPublicUrl(ingredient.audio_key).data.publicUrl
            : null,
          display_order: index,
        })),
        steps: body.steps,
      },
    })

    if (error || !recipeId) {
      console.error('Recipe publish transaction failed:', error)
      return NextResponse.json({ error: 'Recipe could not be published.' }, { status: 500 })
    }

    return NextResponse.json({ id: recipeId }, { status: 201 })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Publishing needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Recipe publish request failed:', error)
    return NextResponse.json({ error: 'Recipe could not be published.' }, { status: 500 })
  }
}
