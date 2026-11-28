'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/context/AuthContext'
import {
  Mic,
  Square,
  RotateCcw,
  Edit3,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ChefHat,
  Sparkles,
  Clock,
  Lock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RecipeData } from '@/lib/constants'

type WizardPhase = 'language' | 'speaking' | 'verify_all' | 'success'

interface StepConfig {
  key: keyof DishDraft
  number: number
  title: string
  subtitle: string
  placeholder: string
  sampleByLang: { ta: string; en: string; hi: string }
}

interface DishDraft {
  dishName: string
  whySpecial: string
  ingredients: string
  alternatives: string
  procedure: string
  importantNote: string
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'
  estimatedTime: string
}

const EIGHT_STEPS: StepConfig[] = [
  {
    key: 'dishName',
    number: 1,
    title: '1. Name of the Dish',
    subtitle: 'Speak the name of the dish clearly.',
    placeholder: 'e.g. Madurai Poondu Rasam',
    sampleByLang: {
      ta: 'மதுரை பூண்டு மிளகு ரசம்',
      en: 'Grandmother’s Pepper Garlic Rasam',
      hi: 'दादी माँ का लहसुन वाला रसम',
    },
  },
  {
    key: 'whySpecial',
    number: 2,
    title: '2. Why So Special?',
    subtitle: 'Tell cooks why this dish is special (used as the card & About description).',
    placeholder: 'e.g. Comforting family recipe made with freshly crushed spices...',
    sampleByLang: {
      ta: 'சளி, இருமலுக்கு உடனடி நிவாரணம் தரும் பாரம்பரிய கிராமத்து ரசம். அம்மியில் இடித்த மிளகு சீரகத்தின் மணம் தனிச்சிறப்பு.',
      en: 'A soothing heirloom family recipe crushed fresh with black pepper and whole garlic cloves—brings instant warmth on rainy evenings.',
      hi: 'सर्दी-जुकाम में तुरंत आराम देने वाली पारंपरिक घरेलू रेसिपी, जिसमें ताज़ा कुटा हुआ लहसुन और काली मिर्च डाला जाता है।',
    },
  },
  {
    key: 'ingredients',
    number: 3,
    title: '3. Ingredients',
    subtitle: 'Speak each ingredient with approximate quantities.',
    placeholder: 'e.g. 3 tomatoes, 10 garlic cloves, 1 tsp pepper, 1 cup tamarind water',
    sampleByLang: {
      ta: '3 நாட்டு தக்காளி, 10 பல் பூண்டு, 1.5 ஸ்பூன் மிளகு, 1.5 ஸ்பூன் சீரகம், 1 கப் புளி கரைசல், கடுகு, பெருங்காயம், கருவேப்பிலை',
      en: '3 ripe country tomatoes, 10 crushed garlic cloves, 1.5 tsp black pepper, 1.5 tsp cumin, 1 cup tamarind water, curry leaves, ghee',
      hi: '3 देसी टमाटर, 10 कली लहसुन, 1.5 चम्मच काली मिर्च, 1.5 चम्मच जीरा, 1 कप इमली का पानी, करी पत्ता, घी',
    },
  },
  {
    key: 'alternatives',
    number: 4,
    title: '4. Alternatives',
    subtitle: 'Suggest swaps (e.g. "Instead of tamarind, use lemon juice").',
    placeholder: 'e.g. Instead of sesame oil, you can use pure cow ghee.',
    sampleByLang: {
      ta: 'நல்லெண்ணெய்க்கு பதிலாக பசு நெய் பயன்படுத்தலாம். நாட்டு தக்காளி இல்லையெனில் புளியை சற்று அதிகரிக்கவும்.',
      en: 'Instead of sesame oil, you can use pure cow ghee. If country tomatoes are unavailable, add half a spoon extra tamarind.',
      hi: 'तिल के तेल की जगह शुद्ध देसी घी का उपयोग कर सकते हैं। इमली न हो तो नींबू का रस डालें।',
    },
  },
  {
    key: 'procedure',
    number: 5,
    title: '5. Recipe Procedure',
    subtitle: 'Explain the cooking steps in order from start to finish.',
    placeholder: 'e.g. Step 1: Mash tomatoes. Step 2: Crush garlic and pepper. Step 3: Temper and simmer...',
    sampleByLang: {
      ta: 'முதலில் புளி நீரில் தக்காளியை கையால் கரைக்கவும். மிளகு, சீரகம், பூண்டை கொரகொரப்பாக இடிக்கவும். நெய்யில் கடுகு தாளித்து, இடித்த விழுது சேர்த்து, புளி கரைசலை ஊற்றி நுரை வரும்போது இறக்கவும்.',
      en: 'First mash tomatoes into tamarind water with salt and turmeric. Coarsely crush pepper, cumin, and garlic. Temper mustard seeds in ghee, sauté crushed spices for 30 seconds, pour tomato water, and switch off as soon as foam rises.',
      hi: 'सबसे पहले इमली के पानी में टमाटर मसल लें। काली मिर्च, जीरा और लहसुन को दरदरा कूट लें। घी में राई और कुटा मसाला भूनें, फिर टमाटर का पानी डालकर झाग आने पर आंच बंद कर दें।',
    },
  },
  {
    key: 'importantNote',
    number: 6,
    title: '6. Important Note',
    subtitle: 'Share one crucial secret or warning so the dish turns out right.',
    placeholder: 'e.g. Never boil rasam hard; switch off heat as soon as froth gathers.',
    sampleByLang: {
      ta: 'ரசம் தளதளவென கொதிக்கக் கூடாது! மேலே வெள்ளை நுரை கட்டிய உடனே அடுப்பை அணைக்க வேண்டும்.',
      en: 'Never let rasam come to a rolling boil—switch off the flame the exact moment white froth gathers at the brim.',
      hi: 'रसम को तेज उबालना नहीं चाहिए! ऊपर सफेद झाग आते ही तुरंत गैस बंद कर दें।',
    },
  },
  {
    key: 'category',
    number: 7,
    title: '7. Category',
    subtitle: 'Speak or tap the category: Breakfast, Lunch, Dinner, or Snacks.',
    placeholder: 'Lunch',
    sampleByLang: {
      ta: 'Lunch',
      en: 'Lunch',
      hi: 'Lunch',
    },
  },
  {
    key: 'estimatedTime',
    number: 8,
    title: '8. Estimated Time to Complete',
    subtitle: 'How many minutes does it take from prep to serving?',
    placeholder: 'e.g. 20 minutes',
    sampleByLang: {
      ta: '20 நிமிடங்கள் (20 mins)',
      en: '20 minutes',
      hi: '20 मिनट (20 mins)',
    },
  },
]

const CATEGORIES: Array<'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'> = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
]

export default function ShareRecipePage() {
  const router = useRouter()
  const { user, isLoggedIn, isCook } = useAuth()

  const [phase, setPhase] = useState<WizardPhase>('language')
  const [selectedLanguage, setSelectedLanguage] = useState<'ta' | 'en' | 'hi'>('ta')
  const [stepIdx, setStepIdx] = useState(0)

  const [draft, setDraft] = useState<DishDraft>({
    dishName: '',
    whySpecial: '',
    ingredients: '',
    alternatives: '',
    procedure: '',
    importantNote: '',
    category: 'Lunch',
    estimatedTime: '',
  })

  // Voice recording UI states
  const [isRecording, setIsRecording] = useState(false)
  const [isEditingText, setIsEditingText] = useState(false)
  const [createdRecipeId, setCreatedRecipeId] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  const currentStepConfig = EIGHT_STEPS[stepIdx]
  const currentValue = draft[currentStepConfig.key]

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {}
      }
    }
  }, [])

  // Start speaking for the active step
  const handleStartRecording = () => {
    setIsRecording(true)
    setIsEditingText(false)

    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        try {
          const rec = new SpeechRecognition()
          rec.continuous = true
          rec.interimResults = true
          rec.lang =
            selectedLanguage === 'ta' ? 'ta-IN' : selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'
          rec.onresult = (e: any) => {
            let spoken = ''
            for (let i = 0; i < e.results.length; i++) {
              spoken += e.results[i][0].transcript + ' '
            }
            const trimmed = spoken.trim()
            if (currentStepConfig.key === 'category') {
              const lower = trimmed.toLowerCase()
              if (lower.includes('break')) updateField('category', 'Breakfast')
              else if (lower.includes('din')) updateField('category', 'Dinner')
              else if (lower.includes('snack')) updateField('category', 'Snacks')
              else updateField('category', 'Lunch')
            } else {
              updateField(currentStepConfig.key, trimmed)
            }
          }
          rec.start()
          recognitionRef.current = rec
        } catch (err) {
          console.warn('SpeechRecognition start failed:', err)
        }
      }
    }
  }

  // Stop recording and populate fallback sample if mic didn't capture text
  const handleStopRecording = () => {
    setIsRecording(false)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
      recognitionRef.current = null
    }

    if (!String(draft[currentStepConfig.key]).trim()) {
      const sample = currentStepConfig.sampleByLang[selectedLanguage]
      updateField(currentStepConfig.key, sample)
    }
  }

  const handleRepeat = () => {
    setIsRecording(false)
    setIsEditingText(false)
    if (currentStepConfig.key !== 'category') {
      updateField(currentStepConfig.key, '')
    }
  }

  const updateField = (key: keyof DishDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const handleContinueStep = () => {
    setIsRecording(false)
    setIsEditingText(false)
    if (stepIdx < EIGHT_STEPS.length - 1) {
      setStepIdx((prev) => prev + 1)
    } else {
      setPhase('verify_all')
    }
  }

  const handlePrevStep = () => {
    setIsRecording(false)
    setIsEditingText(false)
    if (stepIdx > 0) {
      setStepIdx((prev) => prev - 1)
    } else {
      setPhase('language')
    }
  }

  // Publish structured dish into localStorage
  const handlePublish = () => {
    const newId = `custom-${Date.now()}`
    const parsedMinutes = parseInt(draft.estimatedTime.replace(/\D/g, ''), 10) || 20

    const ingredientsList = draft.ingredients
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((item, idx) => ({
        id: `ing-${idx}`,
        name: item,
        quantity: '',
        unit: '',
      }))

    const stepsList = draft.procedure
      .split(/[.।\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((instruction, idx) => ({
        stepNumber: idx + 1,
        instruction,
      }))

    const newRecipe: RecipeData = {
      id: newId,
      title: draft.dishName || 'Home-Style Spoken Dish',
      description: draft.whySpecial || 'Shared by voice from a Suvai Chef.',
      language: selectedLanguage,
      category: draft.category,
      cook: {
        name: user?.name || 'Suvai Chef',
        avatar:
          user?.avatarUrl ||
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        location: 'Home Kitchen',
        badge: 'Verified Chef',
      },
      prepTime: Math.max(5, Math.floor(parsedMinutes * 0.4)),
      cookTime: Math.max(5, Math.ceil(parsedMinutes * 0.6)),
      servings: 4,
      rating: 5.0,
      reviewCount: 1,
      cookedCount: 1,
      viewCount: 1,
      shareCount: 0,
      bayesianRating: 4.85,
      trendScore: 60,
      image:
        selectedLanguage === 'ta'
          ? 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80'
          : selectedLanguage === 'hi'
          ? 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80',
      ingredients:
        ingredientsList.length > 0
          ? ingredientsList
          : [{ id: '1', name: draft.ingredients || 'Fresh home ingredients', quantity: '1', unit: 'portion' }],
      steps:
        stepsList.length > 0
          ? stepsList
          : [{ stepNumber: 1, instruction: draft.procedure || 'Cook gently and serve hot.' }],
      tips: draft.importantNote ? [draft.importantNote] : [],
      alternatives: draft.alternatives,
      importantNote: draft.importantNote,
      reviews: [],
      isDemo: false,
    }

    try {
      const stored = localStorage.getItem('suvai_custom_recipes')
      const existing = stored ? JSON.parse(stored) : []
      localStorage.setItem('suvai_custom_recipes', JSON.stringify([newRecipe, ...existing]))
    } catch (e) {
      console.error(e)
    }

    setCreatedRecipeId(newId)
    setPhase('success')
  }

  // Gate if user is not logged in or not a Chef yet
  if (!isLoggedIn || !isCook) {
    return (
      <AppShell headerTitle="Upload Dish">
        <div className="max-w-md mx-auto py-12 px-4">
          <div className="bg-white rounded-3xl border border-gray-200 p-6 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[#FFA400]/15 text-[#FFA400] flex items-center justify-center mx-auto">
              {!isLoggedIn ? <Lock className="w-8 h-8" /> : <ChefHat className="w-8 h-8" />}
            </div>
            <h2 className="text-xl font-bold text-[#2D2A26]">
              {!isLoggedIn ? 'Sign In Required' : 'Chef Mode Required'}
            </h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              {!isLoggedIn
                ? 'Please sign in first, then click "Become Chef" in the top bar to upload dishes by voice.'
                : 'Click the highlighted "Become Chef" button in the top bar to unlock voice dish uploading!'}
            </p>
            <div className="pt-2 flex flex-col gap-2">
              {!isLoggedIn ? (
                <Link href="/login?redirect=/share">
                  <Button className="w-full h-11 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm">
                    Sign In / Sign Up
                  </Button>
                </Link>
              ) : (
                <Link href="/">
                  <Button className="w-full h-11 bg-[#005B9A] hover:bg-[#004B7F] text-white font-bold rounded-2xl text-sm">
                    Go to Home &amp; Click Become Chef
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell headerTitle="Upload Dish by Voice">
      <div className="space-y-5 pt-2 pb-12 max-w-lg mx-auto">
        {/* PHASE 0: Choose Language Preference (Tamil, English, Hindi) */}
        {phase === 'language' && (
          <div className="bg-white rounded-3xl p-6 border border-gray-200 space-y-6 shadow-sm animate-fade-in">
            <div className="text-center space-y-1.5">
              <Badge className="bg-[#00A896] text-white text-xs">Step 0 • Language</Badge>
              <h2 className="text-xl font-extrabold text-[#2D2A26]">
                Select Your Preferred Language
              </h2>
              <p className="text-xs text-gray-500">
                Choose Tamil, English, or Hindi. Your spoken recipe stays in your chosen language.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                { code: 'ta', label: 'தமிழ் (Tamil)', sub: 'தமிழில் பேசி சமையல் குறிப்பைப் பகிரவும்' },
                { code: 'en', label: 'English', sub: 'Speak your recipe naturally in English' },
                { code: 'hi', label: 'हिन्दी (Hindi)', sub: 'अपनी रेसिपी हिन्दी में बोलकर साझा करें' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.code as 'ta' | 'en' | 'hi')}
                  className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    selectedLanguage === lang.code
                      ? 'border-[#FFA400] bg-[#FFA400]/10 ring-2 ring-[#FFA400]'
                      : 'border-gray-200 hover:bg-[#F7F7F7]'
                  }`}
                >
                  <div>
                    <p className="font-bold text-base text-[#2D2A26]">{lang.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{lang.sub}</p>
                  </div>
                  {selectedLanguage === lang.code && (
                    <CheckCircle2 className="w-5 h-5 text-[#FFA400] shrink-0" />
                  )}
                </button>
              ))}
            </div>

            <Button
              onClick={() => {
                setStepIdx(0)
                setPhase('speaking')
              }}
              className="w-full h-12 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm shadow-md"
            >
              <span>Start 8-Step Voice Recording</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        )}

        {/* PHASE 1-8: 8 Guided Voice Speaking Sections */}
        {phase === 'speaking' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 space-y-5 shadow-sm animate-fade-in">
            {/* Progress Header */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#005B9A]">
                  Section {currentStepConfig.number} of 8
                </span>
                <Badge className="bg-[#00A896] text-white text-[11px]">
                  {selectedLanguage === 'ta' ? 'தமிழ்' : selectedLanguage === 'hi' ? 'हिन्दी' : 'English'}
                </Badge>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFA400] transition-all duration-300"
                  style={{ width: `${((stepIdx + 1) / 8) * 100}%` }}
                />
              </div>
            </div>

            {/* Section Prompt */}
            <div className="text-center space-y-1">
              <h2 className="text-xl font-extrabold text-[#2D2A26]">
                {currentStepConfig.title}
              </h2>
              <p className="text-xs text-gray-500">{currentStepConfig.subtitle}</p>
            </div>

            {/* Category Quick Selector for Step 7 */}
            {currentStepConfig.key === 'category' && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateField('category', cat)}
                    className={`py-3 rounded-2xl text-sm font-bold border transition-all ${
                      draft.category === cat
                        ? 'bg-[#00A896] text-white border-[#00A896] shadow-sm'
                        : 'bg-[#F7F7F7] text-[#2D2A26] border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Giant Voice Microphone Button */}
            <div className="py-3 flex flex-col items-center justify-center space-y-3">
              <div className="relative flex items-center justify-center">
                {isRecording && (
                  <>
                    <span className="absolute h-28 w-28 rounded-full bg-[#FFA400]/25 animate-ping" />
                    <span className="absolute h-24 w-24 rounded-full bg-[#FFA400]/35 animate-pulse" />
                  </>
                )}
                <Button
                  type="button"
                  onClick={isRecording ? handleStopRecording : handleStartRecording}
                  className={`relative w-20 h-20 rounded-full shadow-xl flex items-center justify-center transition-transform active:scale-95 ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-[#FFA400] hover:bg-[#E08F00] text-white'
                  }`}
                >
                  {isRecording ? (
                    <Square className="w-7 h-7 fill-white" />
                  ) : (
                    <Mic className="w-9 h-9" />
                  )}
                </Button>
              </div>
              <p className="text-xs font-semibold text-gray-500">
                {isRecording
                  ? 'Listening... Tap square to finish speaking'
                  : 'Tap microphone and speak'}
              </p>
            </div>

            {/* Large Senior-Friendly Spoken Text Verification Box */}
            {(currentValue || isEditingText) && currentStepConfig.key !== 'category' && (
              <div className="p-4 rounded-2xl bg-[#F7F7F7] border-2 border-[#005B9A]/20 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#005B9A]">
                    Verify What You Spoke:
                  </span>
                </div>

                {isEditingText ? (
                  <textarea
                    value={String(currentValue)}
                    onChange={(e) => updateField(currentStepConfig.key, e.target.value)}
                    placeholder={currentStepConfig.placeholder}
                    rows={4}
                    className="w-full p-3 rounded-xl border border-gray-300 bg-white text-lg font-bold text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
                  />
                ) : (
                  <p className="text-xl sm:text-2xl font-bold text-[#2D2A26] leading-snug break-words">
                    {currentValue}
                  </p>
                )}

                {/* Modify (Text) & Repeat (Re-record) Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingText(!isEditingText)}
                    className="flex-1 h-10 rounded-xl border-[#005B9A] text-[#005B9A] hover:bg-[#005B9A]/10 font-bold text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                    <span>{isEditingText ? 'Done Editing' : 'Text Modify'}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRepeat}
                    className="flex-1 h-10 rounded-xl border-gray-300 text-gray-700 hover:bg-gray-200 font-bold text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    <span>Repeat</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Quick text entry link if user hasn't spoken yet */}
            {!currentValue && !isEditingText && currentStepConfig.key !== 'category' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsEditingText(true)}
                  className="text-xs font-semibold text-[#005B9A] hover:underline"
                >
                  Or tap here to type manually
                </button>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevStep}
                className="h-12 px-4 rounded-2xl border-gray-300 text-gray-700 font-semibold text-xs"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={handleContinueStep}
                disabled={!String(currentValue).trim()}
                className="flex-1 h-12 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm shadow-md disabled:opacity-40"
              >
                <span>
                  {stepIdx === EIGHT_STEPS.length - 1 ? 'Verify All Details' : 'Okay, Continue'}
                </span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          </div>
        )}

        {/* FINAL VERIFICATION & EDIT BEFORE PUBLISH */}
        {phase === 'verify_all' && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 space-y-5 shadow-sm animate-fade-in">
            <div className="space-y-1">
              <Badge className="bg-[#00A896] text-white text-xs">Final Verification</Badge>
              <h2 className="text-xl font-extrabold text-[#2D2A26]">
                Review &amp; Edit Your Dish
              </h2>
              <p className="text-xs text-gray-500">
                Verify all 8 sections below. Edit any field if needed, then click Publish!
              </p>
            </div>

            <div className="space-y-4">
              {EIGHT_STEPS.map((step) => (
                <div
                  key={step.key}
                  className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-gray-200 space-y-1.5"
                >
                  <label className="text-xs font-bold text-[#005B9A] block">
                    {step.title}
                  </label>

                  {step.key === 'category' ? (
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => updateField('category', cat)}
                          className={`py-1.5 rounded-xl text-[11px] font-bold border ${
                            draft.category === cat
                              ? 'bg-[#00A896] text-white border-[#00A896]'
                              : 'bg-white text-gray-600 border-gray-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      value={String(draft[step.key])}
                      onChange={(e) => updateField(step.key, e.target.value)}
                      rows={step.key === 'procedure' || step.key === 'ingredients' ? 3 : 2}
                      className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStepIdx(7)
                  setPhase('speaking')
                }}
                className="h-12 px-4 rounded-2xl border-gray-300 text-gray-700 font-semibold text-xs"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={handlePublish}
                className="flex-1 h-14 bg-[#FFA400] hover:bg-[#E08F00] text-white font-extrabold text-base rounded-2xl shadow-lg"
              >
                <span>Publish Dish</span>
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* PUBLISHED SUCCESS */}
        {phase === 'success' && (
          <div className="bg-white rounded-3xl p-8 border border-gray-200 text-center space-y-5 shadow-sm animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#00A896]/15 border-2 border-[#00A896] mx-auto flex items-center justify-center text-3xl">
              🎉
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-black text-[#2D2A26]">Dish Published!</h2>
              <p className="text-xs text-gray-600 leading-relaxed">
                <strong>{draft.dishName}</strong> is now live on Suvai for everyone to view and try!
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-gray-200 text-left space-y-1">
              <p className="text-xs font-bold text-[#005B9A]">{draft.category} • {draft.estimatedTime}</p>
              <p className="text-xs text-gray-600 line-clamp-2">{draft.whySpecial}</p>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              {createdRecipeId && (
                <Button
                  onClick={() => router.push(`/recipe/${createdRecipeId}`)}
                  className="w-full h-12 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm"
                >
                  View Published Dish
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full h-11 rounded-2xl border-gray-300 text-gray-700 font-semibold text-xs"
              >
                Go to Home Screen
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
