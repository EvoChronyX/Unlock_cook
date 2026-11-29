import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

const IdSchema = z.string().uuid()

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!IdSchema.safeParse(id).success) return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })
    const user = await getSessionUser(request)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('saved_recipes')
      .select('recipe_id')
      .eq('user_id', user.id)
      .eq('recipe_id', id)
      .maybeSingle()
    if (error) {
      console.error('Saved recipe status lookup failed:', error)
      return NextResponse.json({ error: 'Save status is temporarily unavailable.' }, { status: 503 })
    }
    return NextResponse.json({ saved: !!data })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Saved recipes need Supabase configuration.' }, { status: 503 })
    }
    console.error('Saved recipe status request failed:', error)
    return NextResponse.json({ error: 'Save status is temporarily unavailable.' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!IdSchema.safeParse(id).success) return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })
    const user = await getSessionUser(request)
    const supabase = await createClient()
    const { error } = await supabase.from('saved_recipes').insert({ user_id: user.id, recipe_id: id })
    if (error && error.code !== '23505') {
      console.error('Could not save recipe:', error)
      return NextResponse.json({ error: 'Recipe could not be saved.' }, { status: 500 })
    }
    return NextResponse.json({ saved: true })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Saved recipes need Supabase configuration.' }, { status: 503 })
    }
    console.error('Save recipe request failed:', error)
    return NextResponse.json({ error: 'Recipe could not be saved.' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!IdSchema.safeParse(id).success) return NextResponse.json({ error: 'Recipe not found.' }, { status: 404 })
    const user = await getSessionUser(request)
    const supabase = await createClient()
    const { error } = await supabase
      .from('saved_recipes')
      .delete()
      .eq('user_id', user.id)
      .eq('recipe_id', id)
    if (error) {
      console.error('Could not remove saved recipe:', error)
      return NextResponse.json({ error: 'Recipe could not be removed from saved recipes.' }, { status: 500 })
    }
    return NextResponse.json({ saved: false })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Saved recipes need Supabase configuration.' }, { status: 503 })
    }
    console.error('Remove saved recipe request failed:', error)
    return NextResponse.json({ error: 'Recipe could not be removed from saved recipes.' }, { status: 500 })
  }
}
