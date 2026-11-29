import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { z } from 'zod'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const LanguageSchema = z.enum(['en', 'hi', 'ta'])
const RecipeIdSchema = z.string().uuid()
const MAX_AUDIO_BYTES = 20 * 1024 * 1024
const MIME_EXTENSIONS: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request)
    if (!user.isCook) {
      return NextResponse.json({ error: 'Confirm Become Chef before recording recipes.' }, { status: 403 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error('Voice transcription unavailable because GROQ_API_KEY is not configured.')
      return NextResponse.json({ error: 'Voice transcription is unavailable right now. You can use browser speech recognition instead.' }, { status: 503 })
    }

    const formData = await request.formData()
    const audio = formData.get('audio')
    const language = LanguageSchema.safeParse(formData.get('language'))
    const recipeId = RecipeIdSchema.safeParse(formData.get('recipeId'))

    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: 'Choose a non-empty audio recording.' }, { status: 400 })
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: 'Audio recording must be 20 MB or smaller.' }, { status: 413 })
    }
    if (!Object.prototype.hasOwnProperty.call(MIME_EXTENSIONS, audio.type)) {
      return NextResponse.json({ error: 'Unsupported audio type. Use WebM, MP4, MP3, OGG, or WAV.' }, { status: 415 })
    }
    if (!language.success || !recipeId.success) {
      return NextResponse.json({ error: 'Select a supported language and provide a valid recipe draft ID.' }, { status: 400 })
    }

    const audioBytes = Buffer.from(await audio.arrayBuffer())
    const file = new File([new Uint8Array(audioBytes)], `recording.${MIME_EXTENSIONS[audio.type]}`, {
      type: audio.type,
    })
    const groq = new Groq({ apiKey, timeout: 60000 })
    const result = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      language: language.data,
      prompt: 'Transcribe all audible speech verbatim in the same language. This is a cooking recipe or a clarification answer.',
      response_format: 'json',
    })

    if (!result.text.trim() || !/[\p{L}\p{N}]/u.test(result.text)) {
      return NextResponse.json({ error: 'No spoken words were recognized. Make a clear recording or type the text instead.' }, { status: 422 })
    }

    const audioKey = `${user.id}/${recipeId.data}/original.${MIME_EXTENSIONS[audio.type]}`
    let storedAudioKey: string | null = null
    let audioStorageError: string | undefined
    try {
      const supabase = await createClient()
      const { error: uploadError } = await supabase.storage
        .from('recipe-audio')
        .upload(audioKey, audioBytes, { contentType: audio.type, upsert: true })

      if (uploadError) {
        console.error('Recipe audio upload failed:', uploadError)
        audioStorageError = 'Transcription succeeded, but the optional audio file could not be saved.'
      } else {
        storedAudioKey = audioKey
      }
    } catch (error) {
      console.error('Recipe audio storage is unavailable after transcription:', error)
      audioStorageError = 'Transcription succeeded, but the optional audio file could not be saved.'
    }

    return NextResponse.json({
      transcript: result.text.trim(),
      language: language.data,
      audio_key: storedAudioKey,
      audio_storage_error: audioStorageError,
      provider: 'groq-whisper',
    })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Voice transcription storage needs Supabase configuration.' }, { status: 503 })
    }
    console.error('Recipe transcription failed:', error)
    return NextResponse.json({ error: 'Transcription failed. Please try again or use browser speech recognition.' }, { status: 502 })
  }
}
