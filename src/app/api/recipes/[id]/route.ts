import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { RECIPE_SELECT } from '@/lib/recipe-query'
import { toRecipeData, type RecipeRow } from '@/lib/recipe-mapper'

const IdSchema = z.string().uuid()

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!IdSchema.safeParse(id).success) {
      return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('recipes')
      .select(RECIPE_SELECT)
      .eq('id', id)
      .eq('status', 'published')
      .maybeSingle()
      .returns<RecipeRow | null>()

    if (error) {
      console.error('Recipe detail query failed:', error)
      return NextResponse.json({ error: 'Recipe is temporarily unavailable.' }, { status: 503 })
    }
    if (!data) return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })

    return NextResponse.json({ recipe: toRecipeData(data) })
  } catch (error) {
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Recipe detail needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Recipe detail request failed:', error)
    return NextResponse.json({ error: 'Recipe is temporarily unavailable.' }, { status: 500 })
  }
}
