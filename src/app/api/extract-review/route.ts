import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transcript, language = 'en' } = body

    if (!transcript || !transcript.trim()) {
      return NextResponse.json({ error: 'Feedback transcript is required' }, { status: 400 })
    }

    const groqKey = process.env.GROQ_API_KEY
    const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

    if (groqKey) {
      try {
        const groq = new Groq({ apiKey: groqKey })
        const systemPrompt = `You are Suvai's spoken review extractor.
Analyze the user's spoken feedback (e.g. "I made this, four stars, needed more salt").
RULES:
1. Extract an integer rating between 1 and 5. If none stated, default to 5.
2. Extract the concise feedback review text in the cook's original spoken language.
3. Return ONLY a single raw valid JSON object:
{"rating": 4, "text": "concise review text in original language", "language": "${language}"}`

        const completion = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: transcript },
          ],
          model,
          response_format: { type: 'json_object' },
          temperature: 0.1,
        })

        const content = completion.choices[0]?.message?.content
        if (content) {
          const parsed = JSON.parse(content)
          return NextResponse.json({
            rating: Math.min(5, Math.max(1, Number(parsed.rating) || 5)),
            text: parsed.text || transcript,
            language: parsed.language || language,
            provider: 'groq',
          })
        }
      } catch (err) {
        console.warn('Groq review extraction error:', err)
      }
    }

    // Heuristic extraction fallback
    let extractedRating = 5
    const textLower = transcript.toLowerCase()

    if (textLower.includes('1 star') || textLower.includes('one star') || textLower.includes('ஒரு ஸ்டார்')) {
      extractedRating = 1
    } else if (textLower.includes('2 star') || textLower.includes('two star') || textLower.includes('இரண்டு ஸ்டார்')) {
      extractedRating = 2
    } else if (textLower.includes('3 star') || textLower.includes('three star') || textLower.includes('மூன்று ஸ்டார்')) {
      extractedRating = 3
    } else if (textLower.includes('4 star') || textLower.includes('four star') || textLower.includes('நான்கு ஸ்டார்')) {
      extractedRating = 4
    } else if (textLower.includes('5 star') || textLower.includes('five star') || textLower.includes('ஐந்து ஸ்டார்')) {
      extractedRating = 5
    }

    return NextResponse.json({
      rating: extractedRating,
      text: transcript,
      language,
      provider: 'demo',
    })
  } catch (error: any) {
    console.error('Extract review API error:', error)
    return NextResponse.json({ error: 'Failed to extract review' }, { status: 500 })
  }
}
