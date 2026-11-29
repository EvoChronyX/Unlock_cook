'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/context/AuthContext'
import { RECIPE_CATEGORIES, resolveCategoryFromSpeech, type RecipeCategory } from '@/lib/recipe-category'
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
  category: RecipeCategory
  estimatedTime: string
}

interface PublishIngredient {
  name: string
  quantity: string | null
  unit: string | null
  note: string | null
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
    subtitle: 'Speak or tap the category. Choose Others if it was not mentioned.',
    placeholder: 'Others',
    sampleByLang: {
      ta: 'Others',
      en: 'Others',
      hi: 'Others',
    },
  },
  {
    key: 'estimatedTime',
    number: 8,
    title: '8. Estimated Time to Complete',
    subtitle: 'Choose a recommended time or enter the total minutes.',
    placeholder: '20',
    sampleByLang: {
      ta: '20 நிமிடங்கள் (20 mins)',
      en: '20 minutes',
      hi: '20 मिनट (20 mins)',
    },
  },
]

const COOK_TIME_OPTIONS = [
  { value: '5', label: '5 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '120', label: '120 minutes' },
  { value: 'more', label: 'More than 120 minutes' },
] as const

function EstimatedTimePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const selectedOption = value === '5' || value === '30' || value === '120'
    ? value
    : Number(value) > 120
      ? 'more'
      : null

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {COOK_TIME_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              const nextValue = option.value === 'more'
                ? Number(value) > 120 ? value : '121'
                : option.value
              onChange(nextValue)
            }}
            className={`min-h-11 rounded-xl border px-2 py-2 text-xs font-bold ${
              selectedOption === option.value
                ? 'border-[#00A896] bg-[#00A896] text-white'
                : 'border-gray-200 bg-white text-[#2D2A26] hover:bg-gray-100'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <label className="block space-y-1">
        <span className="text-xs font-semibold text-gray-700">Total time in minutes</span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
          placeholder="Enter minutes"
          aria-label="Estimated total time in minutes"
          className="h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
        />
      </label>
    </div>
  )
}

export default function ShareRecipePage() {
  const router = useRouter()
  const { isLoggedIn, isCook } = useAuth()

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
    category: 'Others',
    estimatedTime: '',
  })

  // Voice recording UI states
  const [isRecording, setIsRecording] = useState(false)
  const [isEditingText, setIsEditingText] = useState(false)
  const [createdRecipeId, setCreatedRecipeId] = useState<string | null>(null)
  const [isPreparing, setIsPreparing] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [preparationError, setPreparationError] = useState('')
  const [publishError, setPublishError] = useState('')
  const [clarifications, setClarifications] = useState<string[]>([])
  const [clarificationAnswer, setClarificationAnswer] = useState('')
  const [clarificationHistory, setClarificationHistory] = useState<string[]>([])
  const [isApplyingClarification, setIsApplyingClarification] = useState(false)
  const [clarificationError, setClarificationError] = useState('')
  const [originalTranscript, setOriginalTranscript] = useState('')
  const [audioTranscript, setAudioTranscript] = useState('')
  const [originalAudio, setOriginalAudio] = useState<Blob | null>(null)
  const [isRecordingOriginal, setIsRecordingOriginal] = useState(false)
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false)
  const [audioKey, setAudioKey] = useState<string | null>(null)
  const [audioError, setAudioError] = useState('')
  const [ingredientAudioBlobs, setIngredientAudioBlobs] = useState<Record<number, Blob>>({})
  const [recordingIngredientIndex, setRecordingIngredientIndex] = useState<number | null>(null)
  const [ingredientAudioError, setIngredientAudioError] = useState('')
  const [structuredIngredients, setStructuredIngredients] = useState<PublishIngredient[] | null>(null)
  const [structuredSteps, setStructuredSteps] = useState<Array<{
    step_number: number
    instruction: string
  }> | null>(null)
  const recognitionRef = useRef<any>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordingStreamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const ingredientMediaRecorderRef = useRef<MediaRecorder | null>(null)
  const ingredientRecordingStreamRef = useRef<MediaStream | null>(null)
  const ingredientAudioChunksRef = useRef<Blob[]>([])
  const activeIngredientIndexRef = useRef<number | null>(null)
  const recipeIdRef = useRef<string | null>(null)

  const currentStepConfig = EIGHT_STEPS[stepIdx]
  const currentValue = draft[currentStepConfig.key]
  const canContinueCurrentStep = currentStepConfig.key === 'estimatedTime'
    ? /^\d+$/.test(currentValue) && Number(currentValue) > 0
    : !!currentValue.trim()

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {}
      }
      if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop()
      recordingStreamRef.current?.getTracks().forEach((track) => track.stop())
      if (ingredientMediaRecorderRef.current?.state === 'recording') {
        ingredientMediaRecorderRef.current.stop()
      }
      ingredientRecordingStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const startOriginalAudioRecording = async () => {
    setAudioError('')
    setAudioKey(null)
    setAudioTranscript('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('This browser does not support audio recording. You can still publish the written transcript.')
      return
    }

    let stream: MediaStream | null = null
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const supportedType = ['audio/webm', 'audio/mp4', 'audio/ogg']
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = new MediaRecorder(stream, supportedType ? { mimeType: supportedType } : undefined)
      audioChunksRef.current = []
      recordingStreamRef.current = stream
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data)
      }
      recorder.onstop = () => {
        const contentType = recorder.mimeType.split(';')[0] || 'audio/webm'
        setOriginalAudio(new Blob(audioChunksRef.current, { type: contentType }))
        recordingStreamRef.current?.getTracks().forEach((track) => track.stop())
        recordingStreamRef.current = null
        setIsRecordingOriginal(false)
      }
      recorder.start()
      mediaRecorderRef.current = recorder
      setOriginalAudio(null)
      setIsRecordingOriginal(true)
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop())
      setAudioError(error instanceof Error ? error.message : 'Microphone access was not available.')
    }
  }

  const stopOriginalAudioRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop()
  }

  const startIngredientAudioRecording = async (ingredientIndex: number) => {
    setIngredientAudioError('')
    if (isRecordingOriginal) {
      setIngredientAudioError('Stop the other recording before recording an ingredient.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setIngredientAudioError('This browser does not support audio recording. Browser-generated speech will still be available.')
      return
    }

    let stream: MediaStream | null = null
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const supportedType = ['audio/webm', 'audio/mp4', 'audio/ogg']
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = new MediaRecorder(stream, supportedType ? { mimeType: supportedType } : undefined)
      ingredientAudioChunksRef.current = []
      activeIngredientIndexRef.current = ingredientIndex
      ingredientRecordingStreamRef.current = stream
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) ingredientAudioChunksRef.current.push(event.data)
      }
      recorder.onstop = () => {
        const contentType = recorder.mimeType.split(';')[0] || 'audio/webm'
        const blob = new Blob(ingredientAudioChunksRef.current, { type: contentType })
        const recordedIndex = activeIngredientIndexRef.current
        if (recordedIndex !== null && blob.size > 0) {
          setIngredientAudioBlobs((previous) => ({ ...previous, [recordedIndex]: blob }))
        } else {
          setIngredientAudioError('No audio was captured. Please try recording that ingredient again.')
        }
        ingredientRecordingStreamRef.current?.getTracks().forEach((track) => track.stop())
        ingredientRecordingStreamRef.current = null
        activeIngredientIndexRef.current = null
        setRecordingIngredientIndex(null)
      }
      recorder.start()
      ingredientMediaRecorderRef.current = recorder
      setRecordingIngredientIndex(ingredientIndex)
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop())
      setIngredientAudioError(error instanceof Error ? error.message : 'Microphone access was not available.')
    }
  }

  const stopIngredientAudioRecording = () => {
    if (ingredientMediaRecorderRef.current?.state === 'recording') {
      ingredientMediaRecorderRef.current.stop()
    }
  }

  const transcribeOriginalAudio = async () => {
    if (!originalAudio) return
    setAudioError('')
    setIsTranscribingAudio(true)
    const recipeId = recipeIdRef.current || crypto.randomUUID()
    recipeIdRef.current = recipeId

    try {
      const formData = new FormData()
      formData.append('audio', originalAudio, `original.${originalAudio.type.split('/')[1] || 'webm'}`)
      formData.append('language', selectedLanguage)
      formData.append('recipeId', recipeId)
      const response = await fetch('/api/recipes/transcribe', { method: 'POST', body: formData })
      const result = await response.json() as {
        transcript?: string
        audio_key?: string | null
        audio_storage_error?: string
        error?: string
      }
      if (!response.ok || !result.transcript) {
        throw new Error(result.error || 'Audio transcription failed. Check your connection or remove the audio.')
      }

      setAudioTranscript(result.transcript)
      setAudioKey(result.audio_key ?? null)
      setAudioError(result.audio_storage_error || '')
      if (clarifications.length > 0) setClarificationAnswer(result.transcript)
    } catch (error) {
      setAudioError(error instanceof Error ? error.message : 'Audio transcription failed.')
    } finally {
      setIsTranscribingAudio(false)
    }
  }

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
              updateField('category', resolveCategoryFromSpeech(trimmed))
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

  // Stop recording; when browser recognition is unavailable, the user can type the transcript.
  const handleStopRecording = () => {
    setIsRecording(false)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
      recognitionRef.current = null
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

  const getPublishIngredients = (): PublishIngredient[] => structuredIngredients || draft.ingredients
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((name) => ({ name, quantity: null, unit: null, note: null }))

  const buildOriginalTranscript = () => EIGHT_STEPS
    .map((step) => `${step.title}\n${String(draft[step.key]).trim()}`)
    .filter((section) => section.split('\n')[1])
    .join('\n\n')

  const handleContinueStep = async () => {
    if (isRecording) handleStopRecording()
    setIsRecording(false)
    setIsEditingText(false)
    if (stepIdx < EIGHT_STEPS.length - 1) {
      setStepIdx((prev) => prev + 1)
    } else {
      const transcript = buildOriginalTranscript()
      setOriginalTranscript(transcript)
      setPreparationError('')
      setIsPreparing(true)
      try {
        const response = await fetch('/api/recipes/structure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript, language: selectedLanguage }),
        })
        const result = await response.json() as {
          recipe?: {
            title: string
            description: string
            language: 'en' | 'hi' | 'ta'
            ingredients: Array<{ name: string; quantity: string | null; unit: string | null; note: string | null }>
            steps: Array<{ step_number: number; instruction: string }>
            clarifications: string[]
          }
          error?: string
        }
        if (!response.ok || !result.recipe) {
          throw new Error(result.error || 'AI structuring is unavailable. You can still review and edit your draft.')
        }

        const ingredients = result.recipe.ingredients
        const steps = result.recipe.steps
        setStructuredIngredients(ingredients)
        setIngredientAudioBlobs({})
        setStructuredSteps(steps)
        setClarifications(result.recipe.clarifications || [])
        setDraft((previous) => ({
          ...previous,
          dishName: result.recipe!.title,
          whySpecial: result.recipe!.description || previous.whySpecial,
          ingredients: ingredients.map((item) =>
            [item.quantity, item.unit, item.name, item.note].filter(Boolean).join(' ')
          ).join('\n'),
          procedure: steps.map((step) => `${step.step_number}. ${step.instruction}`).join('\n'),
        }))
      } catch (error) {
        setPreparationError(error instanceof Error ? error.message : 'AI structuring is unavailable. You can still edit your draft.')
      } finally {
        setIsPreparing(false)
        setPhase('verify_all')
      }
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

  const applyClarificationAnswer = async () => {
    const answer = clarificationAnswer.trim() || audioTranscript.trim()
    if (!answer) {
      setClarificationError('Type an answer or transcribe your recorded answer first.')
      return
    }

    const answers = [...clarificationHistory, answer]
    const transcript = [
      originalTranscript || buildOriginalTranscript(),
      `Additional details and answers from the cook:\n${answers.map((item, index) => `${index + 1}. ${item}`).join('\n')}`,
    ].join('\n\n')

    setClarificationError('')
    setIsApplyingClarification(true)
    try {
      const response = await fetch('/api/recipes/structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, language: selectedLanguage }),
      })
      const result = await response.json() as {
        recipe?: {
          title: string
          description: string
          ingredients: Array<{ name: string; quantity: string | null; unit: string | null; note: string | null }>
          steps: Array<{ step_number: number; instruction: string }>
          clarifications: string[]
        }
        error?: string
      }
      if (!response.ok || !result.recipe) {
        throw new Error(result.error || 'The recipe could not be updated from that answer. Your answer is still saved here.')
      }

      const structured = result.recipe
      setStructuredIngredients(structured.ingredients)
      setIngredientAudioBlobs({})
      setStructuredSteps(structured.steps)
      setClarifications(structured.clarifications || [])
      setDraft((previous) => ({
        ...previous,
        dishName: structured.title,
        whySpecial: structured.description || previous.whySpecial,
        ingredients: structured.ingredients.map((item) =>
          [item.quantity, item.unit, item.name, item.note].filter(Boolean).join(' ')
        ).join('\n'),
        procedure: structured.steps.map((step) => `${step.step_number}. ${step.instruction}`).join('\n'),
      }))
      setClarificationHistory(answers)
      setClarificationAnswer('')
      setAudioTranscript('')
      setPreparationError('')
    } catch (error) {
      setClarificationError(error instanceof Error ? error.message : 'The recipe could not be updated from that answer.')
    } finally {
      setIsApplyingClarification(false)
    }
  }

  const buildPublishTranscript = () => {
    const baseTranscript = originalTranscript || buildOriginalTranscript()
    const pendingAnswer = clarificationAnswer.trim() || audioTranscript.trim()
    const answers = [...clarificationHistory, pendingAnswer].filter(Boolean)
    if (!answers.length) return baseTranscript

    return `${baseTranscript}\n\nAdditional details and answers from the cook:\n${answers
      .map((answer, index) => `${index + 1}. ${answer}`)
      .join('\n')}`
  }

  const saveTranscriptAsImportantNote = (transcript: string) => {
    const text = transcript.trim()
    if (!text) return

    setDraft((previous) => {
      const currentNote = previous.importantNote.trim()
      if (currentNote.split('\n').includes(text)) return previous
      return {
        ...previous,
        importantNote: currentNote ? `${currentNote}\n${text}` : text,
      }
    })
  }

  const handlePublish = async () => {
    setPublishError('')
    const ingredients = getPublishIngredients()
    const steps = structuredSteps || draft.procedure
      .split(/\n+|(?<=[.!?।])\s+/)
      .map((instruction) => instruction.replace(/^\d+[.)]\s*/, '').trim())
      .filter(Boolean)
      .map((instruction, index) => ({ step_number: index + 1, instruction }))

    if (!draft.dishName.trim() || !draft.whySpecial.trim() || !ingredients.length || !steps.length) {
      setPublishError('Add a recipe name, description, at least one ingredient, and one cooking step before publishing.')
      return
    }

    if (clarifications.length > 0 && !clarificationAnswer.trim() && !audioTranscript.trim()) {
      setPublishError('Answer the clarification questions before publishing.')
      return
    }
    const parsedMinutes = Number(draft.estimatedTime)
    if (!Number.isInteger(parsedMinutes) || parsedMinutes < 1) {
      setPublishError('Choose an estimated cooking time in whole minutes before publishing.')
      return
    }

    const recipeId = recipeIdRef.current || crypto.randomUUID()
    recipeIdRef.current = recipeId
    setIsPublishing(true)
    try {
      const ingredientsWithAudio: Array<PublishIngredient & { audio_key?: string }> = []
      for (let index = 0; index < ingredients.length; index += 1) {
        const audio = ingredientAudioBlobs[index]
        if (!audio) {
          ingredientsWithAudio.push(ingredients[index])
          continue
        }

        const formData = new FormData()
        formData.append('audio', audio, `ingredient-${index}.${audio.type.split('/')[1] || 'webm'}`)
        formData.append('recipeId', recipeId)
        formData.append('ingredientIndex', String(index))
        const audioResponse = await fetch('/api/recipes/ingredient-audio', {
          method: 'POST',
          body: formData,
        })
        const audioResult = await audioResponse.json() as { audio_key?: string; error?: string }
        if (!audioResponse.ok || !audioResult.audio_key) {
          throw new Error(audioResult.error || `Recording for ingredient ${index + 1} could not be uploaded.`)
        }
        ingredientsWithAudio.push({ ...ingredients[index], audio_key: audioResult.audio_key })
      }

      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: recipeId,
          title: draft.dishName.trim(),
          title_original: selectedLanguage === 'en' ? undefined : draft.dishName.trim(),
          description: draft.whySpecial.trim(),
          language: selectedLanguage,
          original_transcript: buildPublishTranscript(),
          category: draft.category,
          prep_time: null,
          cook_time: Number.isFinite(parsedMinutes) ? parsedMinutes : null,
          servings: null,
          tips: [draft.importantNote.trim(), draft.alternatives.trim()].filter(Boolean),
          audio_key: audioKey || undefined,
          ingredients: ingredientsWithAudio,
          steps,
        }),
      })
      const result = await response.json() as {
        id?: string
        error?: string
        details?: { fieldErrors?: Record<string, string[]>; formErrors?: string[] }
      }
      if (!response.ok || !result.id) {
        const detailMessages = [
          ...(result.details?.formErrors || []),
          ...Object.entries(result.details?.fieldErrors || {})
            .flatMap(([field, messages]) => messages.map((message) => `${field}: ${message}`)),
        ]
        throw new Error([result.error || 'Recipe could not be published.', ...detailMessages].join(' '))
      }
      setCreatedRecipeId(result.id)
      setPhase('success')
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : 'Recipe could not be published.')
    } finally {
      setIsPublishing(false)
    }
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
              <span>Start 8-Step Recipe Guide</span>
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

            {currentStepConfig.key === 'estimatedTime' ? (
              <EstimatedTimePicker
                value={draft.estimatedTime}
                onChange={(value) => updateField('estimatedTime', value)}
              />
            ) : (
              <>
                {/* Category Quick Selector for Step 7 */}
                {currentStepConfig.key === 'category' && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {RECIPE_CATEGORIES.map((cat) => (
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

              </>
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
                disabled={!canContinueCurrentStep || isPreparing}
                className="flex-1 h-12 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm shadow-md disabled:opacity-40"
              >
                <span>
                  {isPreparing ? 'Structuring recipe…' : stepIdx === EIGHT_STEPS.length - 1 ? 'Verify All Details' : 'Okay, Continue'}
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

            {preparationError && (
              <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                {preparationError} Review and edit the details below before publishing.
              </p>
            )}
            {clarifications.length > 0 && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
                <p className="font-bold mb-1">Please clarify these details while reviewing:</p>
                <ul className="list-disc pl-4 space-y-1">
                  {clarifications.map((question, index) => <li key={`${question}-${index}`}>{question}</li>)}
                </ul>
                <label className="mt-3 block space-y-1.5">
                  <span className="font-semibold">Your answer (you can record it below or type it here)</span>
                  <textarea
                    value={clarificationAnswer}
                    onChange={(event) => {
                      setClarificationAnswer(event.target.value)
                      setClarificationError('')
                    }}
                    rows={3}
                    className="w-full rounded-xl border border-sky-200 bg-white p-2.5 text-sm text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
                  />
                </label>
                {(clarificationAnswer.trim() || audioTranscript.trim()) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => saveTranscriptAsImportantNote(clarificationAnswer || audioTranscript)}
                    className="mt-2 h-9 rounded-xl border-sky-300 px-3 text-xs"
                  >
                    Add transcript to Important Note
                  </Button>
                )}
                {clarificationError && (
                  <p role="alert" className="mt-2 text-red-700">{clarificationError}</p>
                )}
                <Button
                  type="button"
                  onClick={() => void applyClarificationAnswer()}
                  disabled={isApplyingClarification || !(clarificationAnswer.trim() || audioTranscript.trim())}
                  className="mt-3 h-9 rounded-xl bg-[#005B9A] px-3 text-xs font-bold text-white hover:bg-[#004879]"
                >
                  {isApplyingClarification ? 'Updating recipe…' : 'Update recipe with answer'}
                </Button>
              </div>
            )}
            {publishError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {publishError}
              </p>
            )}

            <div className="rounded-xl border border-gray-200 bg-[#F7F7F7] p-3 space-y-2">
              <p className="text-xs font-bold text-[#2D2A26]">Original audio (optional)</p>
              <p className="text-[11px] text-gray-600">
                Record a clarification answer or extra recipe details. Transcribed text is kept even if optional audio storage fails.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={isRecordingOriginal ? stopOriginalAudioRecording : startOriginalAudioRecording}
                disabled={isPublishing}
                className="h-10 rounded-xl border-gray-300 text-xs"
              >
                {isRecordingOriginal ? <Square className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
                {isRecordingOriginal ? 'Stop recording' : originalAudio ? 'Record again' : 'Record answer or extra details'}
              </Button>
              {originalAudio && !isRecordingOriginal && (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] text-teal">
                    {audioKey
                      ? 'Transcript ready and audio stored.'
                      : audioTranscript
                        ? 'Transcript ready; audio file was not stored.'
                        : `Audio recorded (${Math.ceil(originalAudio.size / 1024)} KB); transcription is optional.`}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void transcribeOriginalAudio()}
                    disabled={isTranscribingAudio || isPublishing}
                    className="h-8 rounded-lg px-2.5 text-[11px]"
                  >
                    {isTranscribingAudio ? 'Transcribing…' : audioKey ? 'Transcribe again' : 'Transcribe for review'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setOriginalAudio(null)
                      setAudioKey(null)
                      setAudioTranscript('')
                      setAudioError('')
                    }}
                    disabled={isTranscribingAudio || isPublishing}
                    className="h-8 rounded-lg px-2.5 text-[11px]"
                  >
                    Remove audio
                  </Button>
                </div>
              )}
              {audioTranscript && clarifications.length === 0 && (
                <div className="space-y-2">
                  <label htmlFor="audio-transcript" className="text-[11px] font-semibold text-gray-700">
                    Transcription (edit it before adding it to the recipe)
                  </label>
                  <textarea
                    id="audio-transcript"
                    value={audioTranscript}
                    onChange={(event) => setAudioTranscript(event.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-gray-300 bg-white p-2.5 text-sm text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => saveTranscriptAsImportantNote(audioTranscript)}
                    className="h-9 rounded-xl px-3 text-xs"
                  >
                    Add transcript to Important Note
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void applyClarificationAnswer()}
                    disabled={isApplyingClarification || !audioTranscript.trim()}
                    className="h-9 rounded-xl px-3 text-xs"
                  >
                    {isApplyingClarification ? 'Updating recipe…' : 'Add spoken details to recipe'}
                  </Button>
                  {clarificationError && (
                    <p role="alert" className="text-[11px] text-red-700">{clarificationError}</p>
                  )}
                </div>
              )}
              {audioError && <p role="alert" className="text-[11px] text-amber-800">{audioError}</p>}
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
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {RECIPE_CATEGORIES.map((cat) => (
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
                  ) : step.key === 'estimatedTime' ? (
                    <EstimatedTimePicker
                      value={draft.estimatedTime}
                      onChange={(value) => updateField('estimatedTime', value)}
                    />
                  ) : (
                    <textarea
                      value={String(draft[step.key])}
                      disabled={recordingIngredientIndex !== null}
                      onChange={(e) => {
                        updateField(step.key, e.target.value)
                        if (step.key === 'ingredients') {
                          setStructuredIngredients(null)
                          setIngredientAudioBlobs({})
                        }
                        if (step.key === 'procedure') setStructuredSteps(null)
                      }}
                      rows={step.key === 'procedure' || step.key === 'ingredients' ? 3 : 2}
                      className="w-full p-2.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#2D2A26] focus:outline-none focus:ring-2 focus:ring-[#FFA400]"
                    />
                  )}

                  {step.key === 'ingredients' && (
                    <div className="space-y-2 pt-2">
                      <div>
                        <p className="text-xs font-bold text-[#2D2A26]">Original ingredient recordings (optional)</p>
                        <p className="text-[11px] text-gray-600">
                          Record each ingredient separately. Browser-generated speech will also be available after publishing.
                        </p>
                      </div>
                      {getPublishIngredients().map((ingredient, index) => {
                        const isRecording = recordingIngredientIndex === index
                        const hasRecording = !!ingredientAudioBlobs[index]
                        const label = [ingredient.quantity, ingredient.unit, ingredient.name].filter(Boolean).join(' ')
                        return (
                          <div key={`${index}-${ingredient.name}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-2.5">
                            <span className="min-w-0 flex-1 text-xs text-[#2D2A26]">{label}</span>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => isRecording
                                ? stopIngredientAudioRecording()
                                : void startIngredientAudioRecording(index)}
                              disabled={isPublishing || isRecordingOriginal || (recordingIngredientIndex !== null && !isRecording)}
                              className="h-8 shrink-0 rounded-lg px-2.5 text-[11px]"
                            >
                              {isRecording
                                ? <><Square className="mr-1.5 h-3.5 w-3.5" />Stop</>
                                : <><Mic className="mr-1.5 h-3.5 w-3.5" />{hasRecording ? 'Record again' : 'Record original'}</>}
                            </Button>
                            {hasRecording && !isRecording && (
                              <span className="w-full text-[10px] text-teal-700">Recording ready to upload</span>
                            )}
                          </div>
                        )
                      })}
                      {ingredientAudioError && (
                        <p role="alert" className="text-[11px] text-amber-800">{ingredientAudioError}</p>
                      )}
                    </div>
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
                disabled={isPublishing || isPreparing || isRecordingOriginal || recordingIngredientIndex !== null || isTranscribingAudio}
                className="flex-1 h-14 bg-[#FFA400] hover:bg-[#E08F00] text-white font-extrabold text-base rounded-2xl shadow-lg"
              >
                <span>{isPublishing ? 'Publishing…' : 'Publish Dish'}</span>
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
              <p className="text-xs font-bold text-[#005B9A]">{draft.category} • {draft.estimatedTime} minutes</p>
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
