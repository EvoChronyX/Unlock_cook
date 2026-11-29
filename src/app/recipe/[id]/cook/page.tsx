'use client'

import { useState, useEffect, use, useCallback, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRecipe } from '@/hooks/use-recipes'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Mic,
  MicOff,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  Flame,
  Star,
  Send,
  X,
  Clock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'

interface BrowserRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface BrowserRecognition {
  lang: string
  onresult: ((event: BrowserRecognitionEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
}

type BrowserRecognitionConstructor = new () => BrowserRecognition

export default function CookingModePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { recipe, isLoading, error: recipeError } = useRecipe(id)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const previousStepIndexRef = useRef(currentStepIndex)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isVoiceListening, setIsVoiceListening] = useState(false)
  const [voiceCommandFeedback, setVoiceCommandFeedback] = useState<string | null>(null)
  const [showAssistant, setShowAssistant] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  
  // Cooking assistant Q&A state
  const [question, setQuestion] = useState('')
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'assistant'; text: string; source?: string }>>([
    {
      sender: 'assistant',
      text: 'Vanakkam! I am your cooking assistant for this dish. Ask me about ingredient substitutes, step doubts, or heat control!',
      source: 'recipe'
    }
  ])
  const [isAnswering, setIsAnswering] = useState(false)
  const [assistantError, setAssistantError] = useState('')

  // Review submission state for completion
  const [completionRating, setCompletionRating] = useState(5)
  const [spokenReviewText, setSpokenReviewText] = useState('')
  const [isRecordingReview, setIsRecordingReview] = useState(false)
  const [reviewSubmitted, setReviewSubmitted] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`suvai_pending_review:${id}`)
      if (saved) {
        const draft = JSON.parse(saved) as { rating?: number; text?: string }
        if (draft.rating) setCompletionRating(draft.rating)
        if (draft.text) setSpokenReviewText(draft.text)
      }
    } catch (storageError) {
      console.error('Could not restore pending review:', storageError)
    }
  }, [id])

  const steps = recipe?.steps || []
  const currentStep = steps[currentStepIndex]
  const progressPercent = steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0

  // Speak step using Web Speech API
  const speakCurrentStep = useCallback(() => {
    if (!currentStep || typeof window === 'undefined' || !('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()

    const textToSpeak = `Step ${currentStep.stepNumber}. ${currentStep.instruction}. ${currentStep.tip ? `Tip: ${currentStep.tip}` : ''}`
    const utterance = new SpeechSynthesisUtterance(textToSpeak)

    let langCode = 'en-IN'
    if (recipe?.language === 'ta') langCode = 'ta-IN'
    if (recipe?.language === 'hi') langCode = 'hi-IN'

    utterance.lang = langCode
    const voices = window.speechSynthesis.getVoices()
    const voice = voices.find(v => v.lang.startsWith(langCode.slice(0, 2)))
    if (voice) utterance.voice = voice

    utterance.rate = 0.95
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.speak(utterance)
    setIsSpeaking(true)
  }, [currentStep, recipe?.language])

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }

  // Auto-speak when step changes if user has speech enabled
  useEffect(() => {
    const stepChanged = previousStepIndexRef.current !== currentStepIndex
    previousStepIndexRef.current = currentStepIndex
    if (stepChanged && recipe && currentStep && isSpeaking) {
      speakCurrentStep()
    }
  }, [currentStepIndex, currentStep, isSpeaking, recipe, speakCurrentStep])

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // Voice Command Recognition ('next', 'previous', 'repeat', etc.)
  const toggleVoiceCommands = () => {
    if (typeof window === 'undefined') return

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your browser. You can still use the large tap controls!')
      return
    }

    if (isVoiceListening) {
      setIsVoiceListening(false)
      setVoiceCommandFeedback(null)
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = recipe?.language === 'ta' ? 'ta-IN' : recipe?.language === 'hi' ? 'hi-IN' : 'en-IN'

      recognition.onstart = () => {
        setIsVoiceListening(true)
        setVoiceCommandFeedback('Listening for "next", "previous", "repeat"...')
      }

      recognition.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1][0].transcript.toLowerCase().trim()
        setVoiceCommandFeedback(`Heard: "${lastResult}"`)

        if (lastResult.includes('next') || lastResult.includes('அடுத்து') || lastResult.includes('आगे')) {
          handleNext()
        } else if (lastResult.includes('previous') || lastResult.includes('முந்தைய') || lastResult.includes('back') || lastResult.includes('पीछे')) {
          handlePrev()
        } else if (lastResult.includes('repeat') || lastResult.includes('திரும்ப') || lastResult.includes('फिर')) {
          speakCurrentStep()
        }
      }

      recognition.onerror = () => {
        setIsVoiceListening(false)
      }

      recognition.onend = () => {
        setIsVoiceListening(false)
      }

      recognition.start()
    } catch (e) {
      console.error(e)
      setIsVoiceListening(false)
    }
  }

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1)
      stopSpeaking()
    } else {
      setIsCompleted(true)
      stopSpeaking()
    }
  }

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1)
      stopSpeaking()
    }
  }

  // Handle Asking Cooking Assistant
  const handleAskAssistant = async () => {
    if (!question.trim() || !recipe) return

    const userQ = question
    setQuestion('')
    setChatHistory(prev => [...prev, { sender: 'user', text: userQ }])
    setAssistantError('')
    setIsAnswering(true)

    try {
      const response = await fetch('/api/assistant/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipeId: recipe.id,
          question: userQ,
          currentStep: currentStep?.stepNumber,
        }),
      })
      const result = await response.json() as { answer?: string; error?: string }
      if (!response.ok || !result.answer) {
        throw new Error(result.error || 'The assistant could not answer right now.')
      }
      setChatHistory(prev => [...prev, { sender: 'assistant', text: result.answer || '', source: 'AI cooking assistant' }])
    } catch (requestError) {
      setAssistantError(requestError instanceof Error ? requestError.message : 'The assistant could not answer right now.')
    } finally {
      setIsAnswering(false)
    }
  }

  const toggleReviewRecording = () => {
    if (isRecordingReview) return
    const speechWindow = window as Window & {
      SpeechRecognition?: BrowserRecognitionConstructor
      webkitSpeechRecognition?: BrowserRecognitionConstructor
    }
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
    if (!Recognition) {
      setReviewError('Speech recognition is not supported. Type your review below instead.')
      return
    }

    try {
      const recognition = new Recognition()
      recognition.lang = recipe?.language === 'ta' ? 'ta-IN' : recipe?.language === 'hi' ? 'hi-IN' : 'en-IN'
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setSpokenReviewText(transcript)
        setIsRecordingReview(false)
        setReviewError('')
        void fetch('/api/recipes/reviews/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript, language: recipe?.language || 'en' }),
        }).then(async (response) => {
          const result = await response.json() as {
            rating?: number
            rating_was_spoken?: boolean
            review_text?: string
            error?: string
          }
          if (!response.ok) throw new Error(result.error || 'Could not structure the spoken review.')
          if (result.rating) setCompletionRating(result.rating)
          if (result.review_text) setSpokenReviewText(result.review_text)
          if (result.rating_was_spoken === false) {
            setReviewError('No rating was clearly spoken. Confirm or change the selected stars.')
          }
        }).catch((extractError: unknown) => {
          setReviewError(extractError instanceof Error ? extractError.message : 'Could not structure the spoken review. You can edit it manually.')
        })
      }
      recognition.onerror = () => {
        setIsRecordingReview(false)
        setReviewError('Could not recognize speech. You can type your review below.')
      }
      recognition.onend = () => setIsRecordingReview(false)
      setIsRecordingReview(true)
      recognition.start()
    } catch (recordingError) {
      setIsRecordingReview(false)
      setReviewError(recordingError instanceof Error ? recordingError.message : 'Could not start speech recognition.')
    }
  }

  const handleSubmitReview = async () => {
    if (!recipe || !spokenReviewText.trim()) return
    setReviewError('')
    setIsSubmittingReview(true)
    try {
      const response = await fetch(`/api/recipes/${recipe.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: completionRating,
          review_text: spokenReviewText.trim(),
          language: recipe.language,
        }),
      })
      const result = await response.json() as { error?: string }
      if (response.status === 401) {
        sessionStorage.setItem(`suvai_pending_review:${recipe.id}`, JSON.stringify({
          rating: completionRating,
          text: spokenReviewText,
        }))
        router.push(`/login?redirect=${encodeURIComponent(`/recipe/${recipe.id}/cook`)}`)
        return
      }
      if (!response.ok) throw new Error(result.error || 'Review could not be saved.')
      sessionStorage.removeItem(`suvai_pending_review:${recipe.id}`)
      setReviewSubmitted(true)
    } catch (submitError) {
      setReviewError(submitError instanceof Error ? submitError.message : 'Review could not be saved.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brown-900 text-cream flex items-center justify-center p-6">
        <p className="font-semibold text-lg">Loading Hands-Free Cooking Mode...</p>
      </div>
    )
  }
  if (!recipe) {
    return (
      <div role="alert" className="min-h-screen bg-brown-900 text-cream flex items-center justify-center p-6 text-center">
        {recipeError || 'Recipe not found.'}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1F1713] text-[#FFF8EC] flex flex-col justify-between select-none">
      {/* Top Bar */}
      <header className="p-4 border-b border-white/10 flex items-center justify-between bg-black/30 backdrop-blur-md">
        <Link
          href={`/recipe/${recipe.id}`}
          onClick={stopSpeaking}
          className="flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white bg-white/10 px-3 py-1.5 rounded-full"
        >
          <X className="w-4 h-4" />
          <span>Exit Cooking</span>
        </Link>

        {/* Step indicator */}
        <div className="text-center">
          <p className="text-xs font-bold text-saffron uppercase tracking-widest">
            Step {currentStepIndex + 1} of {steps.length}
          </p>
          <p className="text-[11px] text-white/60 max-w-[160px] truncate">
            {recipe.title}
          </p>
        </div>

        {/* Voice control button & Assistant */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={toggleVoiceCommands}
            className={`rounded-full h-8 px-2.5 text-xs font-bold border-white/20 ${
              isVoiceListening ? 'bg-saffron text-white border-saffron animate-pulse' : 'bg-white/10 text-white'
            }`}
            title="Toggle Voice Navigation (Next / Previous / Repeat)"
          >
            {isVoiceListening ? <Mic className="w-3.5 h-3.5 mr-1" /> : <MicOff className="w-3.5 h-3.5 mr-1" />}
            <span>{isVoiceListening ? 'Voice ON' : 'Voice'}</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setShowAssistant(true)}
            className="rounded-full h-8 px-2.5 text-xs font-bold bg-teal hover:bg-teal-600 text-white shadow-sm"
          >
            <HelpCircle className="w-3.5 h-3.5 mr-1" />
            <span>Ask Doubts</span>
          </Button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full bg-white/10 h-1.5">
        <div
          className="bg-saffron h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Voice command toast feedback */}
      {voiceCommandFeedback && (
        <div className="bg-saffron/90 text-white text-xs font-bold py-1.5 px-4 text-center animate-fade-in shadow-md">
          🎙️ {voiceCommandFeedback}
        </div>
      )}

      {/* Main Instruction Display (Optimized for 2-3 meters kitchen visibility) */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-xl mx-auto space-y-6">
        {/* Step Number Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron/20 border border-saffron/40 text-saffron font-extrabold text-sm shadow-inner">
          <Flame className="w-4 h-4 fill-saffron" />
          <span>STEP {currentStep.stepNumber}</span>
        </div>

        {/* The BIG instruction */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-relaxed tracking-wide drop-shadow-md">
          {currentStep.instruction}
        </h2>

        {/* Tip / Warning callout if present */}
        {currentStep.tip && (
          <div className="max-w-md p-4 rounded-2xl bg-teal/20 border border-teal/40 text-teal-200 text-sm font-medium flex items-start gap-2.5 text-left animate-fade-in">
            <Sparkles className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block text-xs uppercase tracking-wider mb-0.5">
                Cook&apos;s Secret Tip:
              </span>
              <span>{currentStep.tip}</span>
            </div>
          </div>
        )}

        {/* Step Duration */}
        {currentStep.duration && (
          <div className="inline-flex items-center gap-1.5 text-xs text-white/50 bg-white/5 px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5" />
            <span>Estimated time: {currentStep.duration}</span>
          </div>
        )}

        {/* Audio reader controls */}
        <div className="pt-2 flex items-center justify-center gap-3">
          <Button
            onClick={isSpeaking ? stopSpeaking : speakCurrentStep}
            className={`rounded-full h-11 px-5 font-bold text-xs flex items-center gap-2 shadow-lg transition-all ${
              isSpeaking ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Pause Audio Reader</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-saffron" />
                <span>Read Step Aloud</span>
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={speakCurrentStep}
            className="rounded-full h-11 px-4 text-xs font-semibold text-white/70 hover:text-white hover:bg-white/10"
            title="Replay step audio"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            <span>Replay</span>
          </Button>
        </div>
      </main>

      {/* Bottom Large Touch Controls */}
      <footer className="p-4 sm:p-6 border-t border-white/10 bg-black/40 backdrop-blur-md">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <Button
            size="lg"
            variant="outline"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="flex-1 h-16 rounded-2xl border-white/20 bg-white/5 text-white hover:bg-white/15 font-extrabold text-base disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-6 h-6 mr-1" />
            <span>Previous</span>
          </Button>

          <Button
            size="lg"
            onClick={handleNext}
            className="flex-1 h-16 rounded-2xl bg-saffron hover:bg-saffron-600 text-white font-extrabold text-base shadow-xl active:scale-[0.98]"
          >
            {currentStepIndex === steps.length - 1 ? (
              <>
                <CheckCircle2 className="w-6 h-6 mr-1" />
                <span>Finish!</span>
              </>
            ) : (
              <>
                <span>Next Step</span>
                <ChevronRight className="w-6 h-6 ml-1" />
              </>
            )}
          </Button>
        </div>
        <p className="text-center text-[10px] text-white/40 mt-2">
          Or say <strong className="text-saffron">&quot;Next&quot;</strong>, <strong className="text-saffron">&quot;Previous&quot;</strong>, or <strong className="text-saffron">&quot;Repeat&quot;</strong>
        </p>
      </footer>

      {/* Cooking Assistant Drawer / Modal */}
      {showAssistant && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          <div className="bg-[#261E1A] text-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/20 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-teal/20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Cooking Assistant</h3>
                  <p className="text-[10px] text-teal-300">Answers from {recipe.title} facts</p>
                </div>
              </div>
              <button
                onClick={() => setShowAssistant(false)}
                className="p-1 rounded-full text-white/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[50vh]">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-saffron text-white rounded-br-none'
                        : 'bg-white/10 text-cream rounded-bl-none border border-white/10'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.source && (
                    <span className="text-[9px] text-teal-400 mt-1 font-semibold">
                      Source: {msg.source}
                    </span>
                  )}
                </div>
              ))}
              {isAnswering && (
                <div className="flex items-center gap-1.5 text-xs text-white/60 p-2">
                  <span className="w-2 h-2 rounded-full bg-saffron animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-saffron animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-saffron animate-bounce [animation-delay:0.4s]" />
                  <span>Checking recipe notes...</span>
                </div>
              )}
              {assistantError && (
                <p role="alert" className="rounded-xl border border-red-300/30 bg-red-950/40 p-2 text-xs text-red-200">
                  {assistantError}
                </p>
              )}
            </div>

            {/* Quick Suggestions */}
            <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto border-t border-white/10 bg-black/20 text-[11px]">
              <button
                onClick={() => setQuestion('What can I substitute for tamarind?')}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                Tamarind substitute?
              </button>
              <button
                onClick={() => setQuestion('Is the heat supposed to be high or low?')}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                Heat control?
              </button>
              <button
                onClick={() => setQuestion('How to tell when it is done?')}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                Doneness signs?
              </button>
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-white/10 flex items-center gap-2 bg-black/30">
              <input
                type="text"
                placeholder="Ask your doubt in English, Tamil, or Hindi..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && void handleAskAssistant()}
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-saffron"
              />
              <Button
                size="sm"
                onClick={() => void handleAskAssistant()}
                className="h-9 px-3 bg-saffron hover:bg-saffron-600 rounded-xl"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Completion Celebration Modal */}
      {isCompleted && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#261E1A] text-white w-full max-w-md rounded-3xl border border-saffron/40 p-6 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-saffron/20 border-2 border-saffron mx-auto flex items-center justify-center text-3xl animate-bounce">
              🎉
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-white">
                Dish Cooked Successfully!
              </h3>
              <p className="text-xs text-sand">
                You just prepared {recipe.title}. The cook&apos;s heritage lives on.
              </p>
            </div>

            {/* Spoken Review Box */}
            {!reviewSubmitted ? (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-left">
                <p className="text-xs font-bold text-saffron uppercase tracking-wider">
                  Leave a Spoken Review (Voice-First)
                </p>

                {/* Rating Stars */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/70">Rating:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setCompletionRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= completionRating
                              ? 'fill-saffron text-saffron'
                              : 'text-white/30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spoken record button */}
                <div className="space-y-2">
                  <Button
                    onClick={toggleReviewRecording}
                    className={`w-full h-11 rounded-xl text-xs font-bold flex items-center justify-center gap-2 ${
                      isRecordingReview
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-saffron text-white hover:bg-saffron-600'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>{isRecordingReview ? 'Recording... Say your review' : 'Speak Your Review ("4 stars, delicious!")'}</span>
                  </Button>

                  <textarea
                    value={spokenReviewText}
                    onChange={(event) => setSpokenReviewText(event.target.value)}
                    placeholder="Type or correct your review..."
                    rows={3}
                    className="w-full rounded-xl border border-white/15 bg-black/40 p-2.5 text-xs text-white placeholder:text-white/40"
                  />
                </div>

                {reviewError && <p role="alert" className="text-xs text-red-300">{reviewError}</p>}
                <Button
                  onClick={() => void handleSubmitReview()}
                  disabled={!spokenReviewText.trim() || isSubmittingReview}
                  className="w-full bg-teal hover:bg-teal-600 text-white text-xs font-bold h-10 rounded-xl"
                >
                  {isSubmittingReview ? 'Saving review...' : 'Confirm and Submit Review'}
                </Button>
              </div>
            ) : (
              <div className="p-3 bg-teal/20 border border-teal/40 rounded-xl text-teal-300 text-xs font-semibold">
                ✓ Thank you! Your review has been recorded and added to the recipe stats.
              </div>
            )}

            <div className="pt-2 flex items-center justify-center gap-3">
              <Link href={`/recipe/${recipe.id}`} className="flex-1">
                <Button variant="outline" className="w-full rounded-xl border-white/20 text-white text-xs h-11">
                  Back to Recipe
                </Button>
              </Link>
              <Link href="/" className="flex-1">
                <Button className="w-full bg-saffron hover:bg-saffron-600 text-white text-xs font-bold h-11 rounded-xl">
                  Explore More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
