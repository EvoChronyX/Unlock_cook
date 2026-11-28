import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio } from '@/lib/transcription'
import { storeAudioRecording } from '@/lib/audio-storage'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File | null
    const language = (formData.get('language') as string) || 'en'
    const browserTranscript = (formData.get('browserTranscript') as string) || ''

    let audioBuffer = Buffer.from([])
    let filename = `recording-${Date.now()}.webm`
    let storageUrl = ''

    if (audioFile && audioFile.size > 0) {
      const arrayBuffer = await audioFile.arrayBuffer()
      audioBuffer = Buffer.from(arrayBuffer)
      filename = audioFile.name || filename

      // Store original recording in local uploads or Supabase
      const storageResult = await storeAudioRecording(audioBuffer, filename, audioFile.type || 'audio/webm')
      storageUrl = storageResult.url
    }

    const result = await transcribeAudio(audioBuffer, filename, language, browserTranscript)

    return NextResponse.json({
      transcript: result.text,
      language: result.language,
      provider: result.provider,
      audioUrl: storageUrl,
    })
  } catch (error: any) {
    console.error('Transcription API error:', error)
    return NextResponse.json(
      { error: error.message || 'Transcription failed' },
      { status: 500 }
    )
  }
}
