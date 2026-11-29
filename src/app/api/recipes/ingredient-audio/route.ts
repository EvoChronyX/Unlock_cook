import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const RecipeIdSchema = z.string().uuid()
const IngredientIndexSchema = z.coerce.number().int().min(0).max(99)
const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const MIME_EXTENSIONS: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/ogg': 'ogg',
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request)
    if (!user.isCook) {
      return NextResponse.json({ error: 'Confirm Become Chef before recording ingredients.' }, { status: 403 })
    }

    const formData = await request.formData()
    const audio = formData.get('audio')
    const recipeId = RecipeIdSchema.safeParse(formData.get('recipeId'))
    const ingredientIndex = IngredientIndexSchema.safeParse(formData.get('ingredientIndex'))

    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: 'Choose a non-empty ingredient recording.' }, { status: 400 })
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: 'Ingredient recording must be 20 MB or smaller.' }, { status: 413 })
    }
    if (!Object.prototype.hasOwnProperty.call(MIME_EXTENSIONS, audio.type)) {
      return NextResponse.json({ error: 'Unsupported recording format. Use WebM, MP4, or OGG.' }, { status: 415 })
    }
    if (!recipeId.success || !ingredientIndex.success) {
      return NextResponse.json({ error: 'Recipe or ingredient recording details are invalid.' }, { status: 400 })
    }

    const audioKey = `${user.id}/${recipeId.data}/ingredients/${ingredientIndex.data}.${MIME_EXTENSIONS[audio.type]}`
    const supabase = await createClient()
    const { error } = await supabase.storage
      .from('recipe-audio')
      .upload(audioKey, Buffer.from(await audio.arrayBuffer()), {
        contentType: audio.type,
        upsert: true,
      })

    if (error) {
      console.error('Ingredient audio upload failed:', error)
      return NextResponse.json({ error: 'Ingredient recording could not be saved.' }, { status: 500 })
    }

    return NextResponse.json({ audio_key: audioKey }, { status: 201 })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Ingredient recordings need Supabase storage configuration.' }, { status: 503 })
    }
    console.error('Ingredient audio upload failed:', error)
    return NextResponse.json({ error: 'Ingredient recording could not be saved.' }, { status: 500 })
  }
}
