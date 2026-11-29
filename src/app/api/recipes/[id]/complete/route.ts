import { NextRequest, NextResponse } from 'next/server'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await getSessionUser(_request)
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('complete_cooking_session', {
      target_recipe_id: id,
    })

    if (error) {
      console.error('Cooking completion transaction failed:', error)
      return NextResponse.json({ error: 'Cooking completion could not be saved.' }, { status: 500 })
    }

    return NextResponse.json({ completed_at: data }, { status: 201 })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Cooking completion needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Cooking completion request failed:', error)
    return NextResponse.json({ error: 'Cooking completion could not be saved.' }, { status: 500 })
  }
}
