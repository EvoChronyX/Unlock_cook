import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

const ReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review_text: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'hi', 'ta']),
})

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('reviews')
      .select('id, rating, review_text, language, created_at, profiles(display_name, avatar_url)')
      .eq('recipe_id', id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Review lookup failed:', error)
      return NextResponse.json({ error: 'Reviews are temporarily unavailable.' }, { status: 503 })
    }
    return NextResponse.json({ reviews: data || [] })
  } catch (error) {
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Reviews need Supabase configuration.' }, { status: 503 })
    }
    console.error('Review lookup failed:', error)
    return NextResponse.json({ error: 'Reviews are temporarily unavailable.' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(request)
    const { id } = await params
    const body = ReviewSchema.safeParse(await request.json())
    if (!body.success) {
      return NextResponse.json({ error: 'Rating, review text, or language is invalid.' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase.rpc('submit_recipe_review', {
      target_recipe_id: id,
      review_rating: body.data.rating,
      review_body: body.data.review_text,
      review_language: body.data.language,
    })

    if (error) {
      console.error('Review submission transaction failed:', error)
      return NextResponse.json({ error: 'Review could not be saved.' }, { status: 500 })
    }
    return NextResponse.json({ ...data, user_id: user.id }, { status: 201 })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Reviews need Supabase configuration.' }, { status: 503 })
    }
    console.error('Review submission failed:', error)
    return NextResponse.json({ error: 'Review could not be saved.' }, { status: 500 })
  }
}
