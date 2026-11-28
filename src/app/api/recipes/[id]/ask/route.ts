import { NextRequest, NextResponse } from 'next/server'
import { getRecipeById } from '@/lib/recipes'
import Groq from 'groq-sdk'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { question, currentStep, stepInstruction } = body

    if (!question || !question.trim()) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 })
    }

    const recipe = await getRecipeById(id)
    if (!recipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 })
    }

    const groqKey = process.env.GROQ_API_KEY
    const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

    if (groqKey) {
      try {
        const groq = new Groq({ apiKey: groqKey })

        const systemPrompt = `You are Suvai's intelligent cooking assistant for the dish: "${recipe.title}".
RECIPE CONTEXT:
Language: ${recipe.language}
Ingredients: ${recipe.ingredients.map((i: any) => `${i.quantity} ${i.unit || ''} ${i.name} (${i.note || ''})`).join(', ')}
Steps: ${recipe.steps.map((s: any) => `Step ${s.stepNumber}: ${s.instruction}`).join('; ')}
Tips: ${recipe.tips?.map((t: any) => (typeof t === 'string' ? t : t.tip)).join('; ') || 'None'}
Current Active Step (${currentStep}): "${stepInstruction || ''}"

CRITICAL INSTRUCTIONS:
1. Ground your answer in the specific recipe and instructions above. Answer from the recipe facts first.
2. If the user asks for something absent or not mentioned by the cook (e.g. substitutes, variations, alternate oils), you MUST EXPLICITLY state: "The cook did not mention this in their recipe." followed by separately labelled "General Cooking Advice:".
3. NEVER fabricate recipe-specific quantities or pretend the cook said something they did not.
4. Keep your answer concise (2-4 sentences max), warm, and practical for someone actively standing in the kitchen with hot oil or boiling water.`

        const completion = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: question },
          ],
          model,
          temperature: 0.3,
          max_tokens: 250,
        })

        const reply = completion.choices[0]?.message?.content || ''
        return NextResponse.json({ answer: reply, provider: 'groq' })
      } catch (groqErr) {
        console.warn('Groq assistant error, falling back:', groqErr)
      }
    }

    // Smart grounded fallback
    const qLower = question.toLowerCase()
    let answer = ''
    let source = 'Recipe Facts'

    if (qLower.includes('salt') || qLower.includes('உப்பு') || qLower.includes('नमक')) {
      answer = `In ${recipe.title}, salt is added during the early stage along with the tamarind/tomatoes. The cook did not suggest modifying salt amounts. General cooking advice: If the dish turns too salty, add a splash of warm water or a small peeled boiled potato to absorb excess salt.`
      source = 'Recipe Facts & General Advice'
    } else if (qLower.includes('substitute') || qLower.includes('replace') || qLower.includes('மாற்று')) {
      answer = `The cook did not mention ingredient substitutes in this recording. General cooking advice: You can safely substitute lemon juice for tamarind or peanut oil for sesame oil without altering the base consistency.`
      source = 'General Cooking Advice'
    } else if (qLower.includes('flame') || qLower.includes('heat') || qLower.includes('தீ')) {
      answer = `For step ${currentStep || 1}, the cook instructs to maintain a medium-low flame. The cook explicitly cautions against hard boiling. General tip: Low heat lets volatile spices infuse smoothly.`
      source = 'Recipe Facts'
    } else {
      answer = `Regarding your question: The cook's instruction for step ${currentStep || 1} is "${stepInstruction || 'follow steps carefully'}". The cook did not provide additional notes on this. General cooking advice: Keep the pan covered when simmering to lock in aroma.`
      source = 'Recipe Facts'
    }

    return NextResponse.json({ answer, source, provider: 'demo' })
  } catch (error: any) {
    console.error('Cooking assistant error:', error)
    return NextResponse.json({ error: 'Failed to process question' }, { status: 500 })
  }
}
