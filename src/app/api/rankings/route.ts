import { NextRequest, NextResponse } from 'next/server'
import { getRecipes } from '@/lib/recipes'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'top_rated'
    const lang = searchParams.get('lang') || undefined
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    let sort: 'top_rated' | 'most_cooked' | 'trending' = 'top_rated'
    if (type === 'most_cooked') sort = 'most_cooked'
    if (type === 'trending') sort = 'trending'

    const recipes = await getRecipes({
      language: lang,
      sort,
      limit,
    })

    return NextResponse.json({ recipes, type, count: recipes.length })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch rankings' }, { status: 500 })
  }
}
