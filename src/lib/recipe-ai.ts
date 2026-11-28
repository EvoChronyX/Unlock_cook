import Groq from 'groq-sdk'
import { z } from 'zod'

export const StructuredRecipeSchema = z.object({
  title: z.string().min(1),
  titleOriginal: z.string().optional(),
  description: z.string().default(''),
  category: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Traditional']).default('Traditional'),
  prepTime: z.number().default(15),
  cookTime: z.number().default(20),
  servings: z.number().default(4),
  ingredients: z.array(
    z.object({
      id: z.string().optional(),
      name: z.string().min(1),
      quantity: z.string().default('1'),
      unit: z.string().optional(),
      note: z.string().optional(),
      orderIdx: z.number().default(0),
    })
  ),
  steps: z.array(
    z.object({
      stepNumber: z.number(),
      instruction: z.string().min(1),
      duration: z.string().optional(),
      tip: z.string().optional(),
    })
  ),
  tips: z.array(z.string()).default([]),
  ambiguities: z.array(z.string()).default([]),
})

export type StructuredRecipe = z.infer<typeof StructuredRecipeSchema>

export async function structureRecipeWithAI(
  transcript: string,
  language: string
): Promise<{ recipe: StructuredRecipe; ambiguities: string[]; provider: 'groq' | 'demo' }> {
  const groqKey = process.env.GROQ_API_KEY
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

  if (groqKey && transcript.trim()) {
    try {
      const groq = new Groq({ apiKey: groqKey })

      const systemPrompt = `You are Suvai's expert Indian recipe extraction engine.
Your task is to convert spoken transcripts into valid structured JSON recipes.
CRITICAL RULES:
1. PRESERVE the cook's original language (${language}). Do NOT translate into English if the cook spoke in Tamil or Hindi.
2. Extract EXACTLY what was explicitly mentioned. NEVER invent quantities, steps, or ingredients.
3. If quantities or crucial details are missing or unclear, list them concisely in the "ambiguities" array as clarification questions.
4. Return ONLY a single raw valid JSON object matching this schema:
{
  "title": "Dish name in language",
  "titleOriginal": "Dish name in native script if known",
  "description": "Short summary",
  "category": "Breakfast" | "Lunch" | "Dinner" | "Snacks" | "Traditional",
  "prepTime": 15,
  "cookTime": 20,
  "servings": 4,
  "ingredients": [
    {"name": "ingredient name", "quantity": "amount", "unit": "unit or piece", "note": "optional"}
  ],
  "steps": [
    {"stepNumber": 1, "instruction": "clear sentence", "duration": "optional", "tip": "optional"}
  ],
  "tips": ["cook tips"],
  "ambiguities": ["clarification questions if info missing"]
}`

      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Here is the cook's spoken transcript in ${language}:\n"""\n${transcript}\n"""` },
        ],
        model,
        response_format: { type: 'json_object' },
        temperature: 0.2,
      })

      const content = completion.choices[0]?.message?.content
      if (content) {
        const parsed = JSON.parse(content)
        const validated = StructuredRecipeSchema.parse(parsed)
        return {
          recipe: validated,
          ambiguities: validated.ambiguities || [],
          provider: 'groq',
        }
      }
    } catch (err) {
      console.warn('Groq recipe structuring failed, falling back:', err)
    }
  }

  // Graceful rule-based extraction fallback
  const isTamil = language === 'ta' || transcript.includes('ரசம்') || transcript.includes('வணக்கம்')
  const isHindi = language === 'hi' || transcript.includes('पराठा') || transcript.includes('नमस्ते')

  if (isTamil) {
    return {
      recipe: {
        title: 'கிராமத்து பூண்டு ரசம் (Village Garlic Rasam)',
        titleOriginal: 'கிராமத்து தக்காளி பூண்டு ரசம்',
        description: 'Authentic village garlic tomato rasam crushed coarsely in traditional mortar and pestle.',
        category: 'Traditional',
        prepTime: 10,
        cookTime: 15,
        servings: 4,
        ingredients: [
          { name: 'Country Tomatoes (நாட்டு தக்காளி)', quantity: '3', unit: 'medium' },
          { name: 'Garlic with skin (பூண்டு)', quantity: '10', unit: 'cloves' },
          { name: 'Black peppercorns (மிளகு)', quantity: '1.5', unit: 'tsp' },
          { name: 'Cumin seeds (சீரகம்)', quantity: '1.5', unit: 'tsp' },
          { name: 'Tamarind water (புளி கரைசல்)', quantity: '1', unit: 'cup' },
          { name: 'Sesame oil or Ghee', quantity: '1.5', unit: 'tbsp' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'புளி தண்ணீரில் நாட்டு தக்காளியை கையால் நன்கு கரைத்துக் கொள்ளவும்.' },
          { stepNumber: 2, instruction: 'பூண்டு, மிளகு, சீரகத்தை உரலில் கொரகொரப்பாக இடிக்கவும்.' },
          { stepNumber: 3, instruction: 'நல்லெண்ணெயில் கடுகு பெருங்காயம் தாளித்து, இடித்த விழுது சேர்க்கவும்.' },
          { stepNumber: 4, instruction: 'தக்காளி புளி கரைசல் சேர்த்து நுரைத்து வரும்போது உடனடியாக அடுப்பை அணைக்கவும்.' },
        ],
        tips: ['ரசம் கொதிக்க விடக்கூடாது; நுரை கட்டியதும் இறக்க வேண்டும்.'],
        ambiguities: ['Did you use country tomatoes or regular tomatoes?'],
      },
      ambiguities: ['Did you use country tomatoes or regular tomatoes?'],
      provider: 'demo',
    }
  } else if (isHindi) {
    return {
      recipe: {
        title: 'ढाबा स्टाइल कुरकुरा आलू पराठा',
        titleOriginal: 'ढाबा स्टाइल आलू पराठा',
        description: 'Crispy dhaba style stuffed potato paratha roasted on iron tawa with butter.',
        category: 'Breakfast',
        prepTime: 20,
        cookTime: 15,
        servings: 4,
        ingredients: [
          { name: 'गेहूं का आटा (Wheat flour)', quantity: '2', unit: 'cups' },
          { name: 'उबले आलू (Boiled potatoes)', quantity: '4', unit: 'large' },
          { name: 'अनारदाना पाउडर (Anardana)', quantity: '1', unit: 'tsp' },
          { name: 'अजवायन और कसूरी मेथी', quantity: '1', unit: 'tsp each' },
          { name: 'देसी मक्खन या घी', quantity: '3', unit: 'tbsp' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'गेहूं के आटे में हल्का नमक डालकर नरम आटा गूंथ लें और 15 मिनट ढककर रखें।' },
          { stepNumber: 2, instruction: 'उबले ठंडे आलू में अनारदाना, अजवायन, हरी मिर्च और कसूरी मेथी मिलाएं।' },
          { stepNumber: 3, instruction: 'लोई में आलू का भरावन भरकर हल्के हाथ से पराठा बेलें।' },
          { stepNumber: 4, instruction: 'तवे पर दोनों तरफ सूखा सेकने के बाद देसी मक्खन लगाकर सुनहरा कुरकुरा करें।' },
        ],
        tips: ['आलू को ठंडा करके कद्दूकस करें ताकि पराठा बेलते समय फटे नहीं।'],
        ambiguities: ['Do you recommend whole wheat flour or mixed multigrain?'],
      },
      ambiguities: ['Do you recommend whole wheat flour or mixed multigrain?'],
      provider: 'demo',
    }
  } else {
    return {
      recipe: {
        title: 'Tempered South Indian Curd Rice',
        titleOriginal: 'Thayir Sadam',
        description: 'Velvety curd rice tempered with mustard, urad dal, ginger, and curry leaves.',
        category: 'Lunch',
        prepTime: 5,
        cookTime: 15,
        servings: 3,
        ingredients: [
          { name: 'Cooked short-grain rice', quantity: '1', unit: 'cup', note: 'mashed warm' },
          { name: 'Warm boiled whole milk', quantity: '0.5', unit: 'cup' },
          { name: 'Fresh homemade yogurt', quantity: '1.5', unit: 'cups' },
          { name: 'Mustard seeds & Urad dal', quantity: '1', unit: 'tsp each' },
          { name: 'Ginger & green chillies', quantity: '1', unit: 'tbsp' },
        ],
        steps: [
          { stepNumber: 1, instruction: 'Mash hot cooked rice thoroughly with potato masher.' },
          { stepNumber: 2, instruction: 'Mix in warm milk first to prevent souring, then fold in fresh curd.' },
          { stepNumber: 3, instruction: 'Splutter mustard seeds, golden urad dal, ginger, and curry leaves in hot oil.' },
          { stepNumber: 4, instruction: 'Pour hot tadka over curd rice and serve chilled with pickle.' },
        ],
        tips: ['Adding warm milk first preserves freshness when packing for travel.'],
        ambiguities: ['Should the rice be completely cooled before adding curd?'],
      },
      ambiguities: ['Should the rice be completely cooled before adding curd?'],
      provider: 'demo',
    }
  }
}
