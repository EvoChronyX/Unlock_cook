import Groq from 'groq-sdk'

export interface TranscriptionResult {
  text: string
  provider: 'groq-whisper' | 'browser' | 'demo'
  language: string
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  filename: string,
  language: string = 'en',
  browserTranscript?: string
): Promise<TranscriptionResult> {
  const groqKey = process.env.GROQ_API_KEY

  if (groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey })
      // Use Groq Whisper API
      // Create a File object or ReadStream for groq SDK
      const file = new File([audioBuffer], filename, { type: 'audio/webm' })
      const translation = await groq.audio.transcriptions.create({
        file: file,
        model: 'whisper-large-v3',
        language: language.slice(0, 2),
      })

      if (translation.text) {
        return {
          text: translation.text,
          provider: 'groq-whisper',
          language,
        }
      }
    } catch (err) {
      console.warn('Groq Whisper transcription failed, falling back:', err)
    }
  }

  // Fallback 1: If browser speech recognition sent transcript
  if (browserTranscript && browserTranscript.trim()) {
    return {
      text: browserTranscript.trim(),
      provider: 'browser',
      language,
    }
  }

  // Fallback 2: Authentic language-specific demo transcript
  let demoTranscript = ''
  if (language === 'ta') {
    demoTranscript =
      'வணக்கம், இன்னைக்கு எங்க பாரம்பரிய கிராமத்து தக்காளி பூண்டு ரசம் செய்ய போறோம். மூணு நாட்டு தக்காளி, பத்து பல் பூண்டு தோலோடு இடிச்சு, ஒன்றரை ஸ்பூன் மிளகு, சீரகம் அம்மில பொடிச்சு, நல்லெண்ணெய்ல கடுகு பெருங்காயம் தாளிச்சு, புளி தண்ணி விட்டு, நுரைத்து வரும்போது உடனே இறக்கி கொத்தமல்லி தூவி பரிமாறவும்.'
  } else if (language === 'hi') {
    demoTranscript =
      'नमस्ते, आज हम बनाएंगे ढाबा स्टाइल कुरकुरा आलू पराठा। चार उबले हुए ठंडे आलू को कद्दूकस करके उसमें अनारदाना पाउडर, अजवायन, कसूरी मेथी और हरी मिर्च मिलाएं। गेहूं के नरम आटे में भरकर लोहे के तवे पर मक्खन या देसी घी लगाकर दोनों तरफ से करारा सेकें।'
  } else {
    demoTranscript =
      'Today we are making traditional temple style lemon rice. Cook two cups of rice and let it cool completely. In a pan heat oil, fry peanuts until crisp, splutter mustard seeds, chana dal, urad dal, green chillies, ginger, curry leaves, and turmeric. Turn off heat, stir in fresh lemon juice and salt, then mix gently into the cooled rice.'
  }

  return {
    text: demoTranscript,
    provider: 'demo',
    language,
  }
}
