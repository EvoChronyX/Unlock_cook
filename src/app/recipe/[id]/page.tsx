'use client'

import { useState, useEffect, use, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/AppShell'
import { SuvaiAvatar } from '@/components/ui/SuvaiAvatar'
import { useRecipe } from '@/hooks/use-recipes'
import { useAuth } from '@/context/AuthContext'
import {
  Clock,
  Users,
  Flame,
  Star,
  Share2,
  Bookmark,
  ChefHat,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ArrowLeft,
  Sparkles,
  MessageSquare,
  Mic,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { IngredientItem } from '@/lib/constants'

export default function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { isLoggedIn } = useAuth()
  const { recipe, isLoading, error } = useRecipe(id)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlayingOriginal, setIsPlayingOriginal] = useState(false)
  const [isPlayingTTS, setIsPlayingTTS] = useState(false)
  const [speakingIngredientId, setSpeakingIngredientId] = useState<string | null>(null)
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)
  const [copiedShare, setCopiedShare] = useState(false)
  const [shareError, setShareError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(true)

  useEffect(() => {
    const requestId = crypto.randomUUID()
    fetch(`/api/recipes/${id}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'view', request_id: requestId }),
    }).catch((eventError) => console.error('Could not record recipe view:', eventError))
  }, [id])

  useEffect(() => {
    if (!isLoggedIn) {
      setSaved(false)
      return
    }

    const controller = new AbortController()
    fetch(`/api/recipes/${id}/save`, { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) return
        const result = await response.json() as { saved?: boolean; error?: string }
        if (!response.ok) throw new Error(result.error || 'Could not load save status.')
        setSaved(!!result.saved)
      })
      .catch((saveStatusError: unknown) => {
        if (saveStatusError instanceof Error && saveStatusError.name === 'AbortError') return
        setSaveError(saveStatusError instanceof Error ? saveStatusError.message : 'Could not load save status.')
      })
    return () => controller.abort()
  }, [id, isLoggedIn])

  // Browser SpeechSynthesis Handler (Tamil / Hindi / English)
  const handleToggleTTS = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsSupported(false)
      return
    }

    if (isPlayingTTS) {
      window.speechSynthesis.cancel()
      setIsPlayingTTS(false)
      setSpeakingIngredientId(null)
      return
    }

    // Stop original audio if playing
    setIsPlayingOriginal(false)

    window.speechSynthesis.cancel()
    document.querySelectorAll<HTMLAudioElement>('[data-ingredient-audio]').forEach((audio) => audio.pause())
    setSpeakingIngredientId(null)

    if (!recipe) return

    // Construct text to read
    const textToRead = `${recipe.title}. Recipe by ${recipe.cook.name}. Cook time ${recipe.cookTime} minutes. Instructions: ${recipe.steps.map(s => `Step ${s.stepNumber}: ${s.instruction}`).join('. ')}`

    const utterance = new SpeechSynthesisUtterance(textToRead)
    
    // Choose appropriate voice for language
    const voices = window.speechSynthesis.getVoices()
    let langCode = 'en-IN'
    if (recipe.language === 'ta') langCode = 'ta-IN'
    if (recipe.language === 'hi') langCode = 'hi-IN'

    utterance.lang = langCode
    const voice = voices.find(v => v.lang.startsWith(langCode.slice(0, 2)))
    if (voice) utterance.voice = voice

    utterance.rate = 0.95
    utterance.onend = () => setIsPlayingTTS(false)
    utterance.onerror = () => setIsPlayingTTS(false)

    window.speechSynthesis.speak(utterance)
    setIsPlayingTTS(true)
  }

  // Original Audio Player Simulator (with authentic audio feedback)
  const handleToggleOriginal = async () => {
    if (!audioRef.current || !recipe?.audioSampleUrl) return
    if (isPlayingOriginal) {
      audioRef.current.pause()
      return
    }
    if ((isPlayingTTS || speakingIngredientId) && typeof window !== 'undefined') {
      window.speechSynthesis.cancel()
      setIsPlayingTTS(false)
      setSpeakingIngredientId(null)
    }
    try {
      await audioRef.current.play()
    } catch (playError) {
      console.error('Original audio playback failed:', playError)
    }
  }

  const handleToggleIngredientSpeech = (item: IngredientItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsSupported(false)
      return
    }

    if (speakingIngredientId === item.id) {
      window.speechSynthesis.cancel()
      setSpeakingIngredientId(null)
      return
    }

    window.speechSynthesis.cancel()
    audioRef.current?.pause()
    document.querySelectorAll<HTMLAudioElement>('[data-ingredient-audio]').forEach((audio) => audio.pause())
    setIsPlayingTTS(false)
    setIsPlayingOriginal(false)

    const quantity = [item.quantity, item.unit].filter(Boolean).join(' ')
    const text = `${quantity ? `${quantity} ` : ''}${item.name}${item.note ? `. ${item.note}` : ''}`
    const utterance = new SpeechSynthesisUtterance(text)
    const langCode = recipe?.language === 'ta' ? 'ta-IN' : recipe?.language === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.lang = langCode
    const voice = window.speechSynthesis.getVoices().find((candidate) => candidate.lang.startsWith(langCode.slice(0, 2)))
    if (voice) utterance.voice = voice
    utterance.rate = 0.95
    utterance.onend = () => setSpeakingIngredientId(null)
    utterance.onerror = () => setSpeakingIngredientId(null)

    window.speechSynthesis.speak(utterance)
    setSpeakingIngredientId(item.id)
  }

  const toggleIngredient = (id: string) => {
    setCheckedIngredients(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleShare = async () => {
    setShareError('')
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(window.location.href)
        const requestId = crypto.randomUUID()
        const response = await fetch(`/api/recipes/${id}/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'share', request_id: requestId }),
        })
        if (!response.ok) console.error('Share link copied but analytics event could not be recorded.')
        setCopiedShare(true)
        setTimeout(() => setCopiedShare(false), 2000)
      } catch (shareError) {
        setShareError(shareError instanceof Error ? shareError.message : 'Could not copy the recipe link.')
      }
    } else {
      setShareError('Clipboard access is unavailable in this browser.')
    }
  }

  const handleSave = async () => {
    if (!isLoggedIn) {
      router.push(`/login?redirect=${encodeURIComponent(`/recipe/${id}`)}`)
      return
    }
    setIsSaving(true)
    setSaveError('')
    try {
      const response = await fetch(`/api/recipes/${id}/save`, { method: saved ? 'DELETE' : 'POST' })
      const result = await response.json() as { saved?: boolean; error?: string }
      if (!response.ok) throw new Error(result.error || 'Could not update saved recipes.')
      setSaved(!!result.saved)
    } catch (requestError) {
      setSaveError(requestError instanceof Error ? requestError.message : 'Could not update saved recipes.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <AppShell>
        <div className="py-20 text-center space-y-4">
          <div className="text-4xl animate-bounce">🍛</div>
          <p className="text-sm font-semibold text-brown">Loading recipe...</p>
        </div>
      </AppShell>
    )
  }
  if (!recipe) {
    return (
      <AppShell>
        <div role="alert" className="py-20 text-center text-sm text-brown">
          {error || 'Recipe not found.'}
        </div>
      </AppShell>
    )
  }

  const languageLabel = {
    ta: 'தமிழ் (Tamil)',
    en: 'English',
    hi: 'हिन्दी (Hindi)',
  }[recipe.language] || recipe.language

  return (
    <AppShell hideNav={false}>
      <div className="space-y-6 pt-2 pb-12">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-brown/70 hover:text-brown bg-sand/50 px-3 py-1.5 rounded-full transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Recipes</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={handleSave}
              disabled={isSaving}
              className={`rounded-full border-sand ${saved ? 'bg-saffron text-white border-saffron' : 'bg-white text-brown'}`}
              title={saved ? 'Remove from saved recipes' : 'Save to My Kitchen'}
            >
              <Bookmark className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={handleShare}
              className="rounded-full border-sand bg-white text-brown"
              title="Share Recipe"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {copiedShare && (
          <div className="bg-teal text-white text-xs font-semibold py-2 px-3 rounded-xl text-center shadow-md animate-fade-in">
            Link copied to clipboard! Share with family.
          </div>
        )}
        {shareError && <p role="alert" className="text-center text-xs text-red-600">{shareError}</p>}
        {saveError && <p role="alert" className="text-center text-xs text-red-600">{saveError}</p>}

        {/* Hero Image & Title Section */}
        <div className="relative rounded-3xl overflow-hidden border border-sand bg-sand/30 shadow-sm">
          <div className="relative h-64 sm:h-72 w-full">
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

            {/* Badges on image */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <Badge className="bg-teal text-white font-bold text-xs px-2.5 py-0.5 shadow-sm">
                {languageLabel}
              </Badge>
              <Badge className="bg-white/90 text-brown font-semibold text-xs px-2.5 py-0.5 backdrop-blur-sm">
                {recipe.category}
              </Badge>
            </div>

            {/* Title & Cook Overlay */}
            <div className="absolute bottom-4 left-4 right-4 text-white space-y-2">
              <h1 className="text-xl sm:text-2xl font-black leading-tight drop-shadow-md">
                {recipe.title}
              </h1>
              {recipe.titleOriginal && recipe.language !== 'en' && (
                <p className="text-sm font-semibold text-sand drop-shadow-sm">
                  {recipe.titleOriginal}
                </p>
              )}

              {/* Cook Profile Row */}
              <div className="flex items-center justify-between pt-1 border-t border-white/20 text-xs text-white/90">
                <div className="flex items-center gap-2">
                  <SuvaiAvatar className="w-7 h-7 rounded-full border-2 border-saffron text-[7px]" />
                  <div>
                    <p className="font-bold leading-none">{recipe.cook.name}</p>
                    <p className="text-[10px] text-white/70">{recipe.cook.location}</p>
                  </div>
                </div>
                {recipe.cook.badge && (
                  <Badge variant="outline" className="border-saffron/70 text-saffron-200 text-[10px] bg-black/30">
                    {recipe.cook.badge}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Metric Stats Strip */}
        <div className="grid grid-cols-4 gap-2 bg-white rounded-2xl p-3 border border-sand text-center">
          <div className="space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-saffron-700 font-bold text-sm">
              <Star className="w-3.5 h-3.5 fill-saffron text-saffron" />
              <span>{recipe.rating.toFixed(1)}</span>
            </div>
            <p className="text-[10px] text-brown/50">{recipe.reviewCount} reviews</p>
          </div>
          <div className="space-y-0.5 border-l border-sand">
            <div className="flex items-center justify-center gap-1 text-brown font-bold text-sm">
              <Clock className="w-3.5 h-3.5 text-teal" />
              <span>{recipe.cookTime}m</span>
            </div>
            <p className="text-[10px] text-brown/50">Cook Time</p>
          </div>
          <div className="space-y-0.5 border-l border-sand">
            <div className="flex items-center justify-center gap-1 text-brown font-bold text-sm">
              <Users className="w-3.5 h-3.5 text-teal" />
              <span>{recipe.servings}</span>
            </div>
            <p className="text-[10px] text-brown/50">Servings</p>
          </div>
          <div className="space-y-0.5 border-l border-sand">
            <div className="flex items-center justify-center gap-1 text-saffron font-bold text-sm">
              <Flame className="w-3.5 h-3.5 fill-saffron" />
              <span>{recipe.cookedCount}</span>
            </div>
            <p className="text-[10px] text-brown/50">Cooked</p>
          </div>
        </div>

        {/* Primary Action: START COOKING (Opens Fullscreen Hands-free Mode) */}
        <div>
          <Link href={`/recipe/${recipe.id}/cook`} className="block">
            <Button className="w-full h-14 bg-saffron hover:bg-saffron-600 text-white font-extrabold text-base rounded-2xl shadow-lg hover:shadow-xl flex items-center justify-center gap-3 transition-transform active:scale-[0.98]">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-white" />
              </div>
              <span>Start Cooking Mode (Hands-Free)</span>
            </Button>
          </Link>
          <p className="text-center text-[11px] text-brown/50 mt-1.5">
            Voice-guided step-by-step cooking with automatic audio reader
          </p>
        </div>

        {/* Two Independent Playback Modes (Original Voice vs Browser TTS) */}
        <section className="bg-white rounded-3xl p-4 border border-sand space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-brown flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-saffron" />
              <span>Audio Playback Modes</span>
            </h3>
            <span className="text-[10px] font-medium text-teal bg-teal/10 px-2 py-0.5 rounded-full">
              Never silently translated
            </span>
          </div>

          {/* Mode 1: Original Cook Recording */}
          {recipe.audioSampleUrl ? (
            <div className="p-3 rounded-2xl bg-sand/30 border border-sand/80 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-brown">Original voice recording</p>
                  <p className="text-[11px] text-brown/60">
                    Recorded by {recipe.cook.name} in {recipe.language.toUpperCase()}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => void handleToggleOriginal()}
                  className={`h-9 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 ${
                    isPlayingOriginal ? 'bg-brown text-white' : 'bg-saffron hover:bg-saffron-600 text-white'
                  }`}
                >
                  {isPlayingOriginal ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  <span>{isPlayingOriginal ? 'Pause recording' : 'Play original'}</span>
                </Button>
              </div>
              <audio
                ref={audioRef}
                src={recipe.audioSampleUrl}
                controls
                className="w-full"
                onPlay={() => {
                  if (typeof window !== 'undefined') {
                    window.speechSynthesis.cancel()
                    setIsPlayingTTS(false)
                    setSpeakingIngredientId(null)
                  }
                  document.querySelectorAll<HTMLAudioElement>('[data-ingredient-audio]').forEach((audio) => audio.pause())
                  setIsPlayingOriginal(true)
                }}
                onPause={() => setIsPlayingOriginal(false)}
                onEnded={() => setIsPlayingOriginal(false)}
              />
            </div>
          ) : (
            <p className="rounded-2xl bg-sand/30 p-3 text-xs text-brown/60">
              This recipe has no original recording. Browser-generated speech is available below.
            </p>
          )}

          {/* Mode 2: Browser-Generated Speech (TTS) */}
          <div className="p-3 rounded-2xl bg-teal/5 border border-teal/20 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-teal flex items-center gap-1">
                  <span>🔊 Mode 2: Browser-Generated Speech</span>
                </p>
                <p className="text-[11px] text-teal/70">
                  Synthesized speech using browser Tamil/Hindi/English voice
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleTTS}
                className={`h-9 px-3.5 rounded-xl font-bold text-xs border-teal text-teal hover:bg-teal hover:text-white ${
                  isPlayingTTS ? 'bg-teal text-white' : 'bg-white'
                }`}
              >
                {isPlayingTTS ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isPlayingTTS ? 'Stop TTS' : 'Read Aloud'}</span>
              </Button>
            </div>

            {/* Mandatory Disclaimer */}
            <div className="flex items-start gap-1.5 text-[10px] text-teal/80 bg-teal/10 p-2 rounded-xl">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-teal" />
              <p>
                <strong>Notice:</strong> This is computer-synthesized speech generated by your browser. It is <em>never</em> represented as the original cook&apos;s voice.
              </p>
            </div>
          </div>
        </section>

        {/* Description */}
        <div className="bg-white rounded-3xl p-4 border border-sand space-y-2">
          <h3 className="font-bold text-sm text-brown">About this recipe</h3>
          <p className="text-xs text-brown/80 leading-relaxed italic">
            &ldquo;{recipe.description}&rdquo;
          </p>
        </div>

        {/* Ingredients Section with interactive checkmarks */}
        <section className="bg-white rounded-3xl p-4 border border-sand space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-brown">Ingredients</h3>
              <Badge variant="outline" className="text-[10px] text-brown/60 border-sand">
                {recipe.ingredients.length} items
              </Badge>
            </div>
            <span className="text-[10px] text-brown/40">Tap to check off</span>
          </div>

          <div className="divide-y divide-sand/40">
            {recipe.ingredients.map((item) => {
              const checked = checkedIngredients[item.id] || false
              return (
                <div
                  key={item.id}
                  onClick={() => toggleIngredient(item.id)}
                  className="py-2.5 flex items-start gap-2.5 cursor-pointer select-none group"
                >
                  <div className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    checked ? 'bg-teal border-teal text-white' : 'border-sand group-hover:border-saffron'
                  }`}>
                    {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1 text-xs">
                    <p className={`font-medium ${checked ? 'line-through text-brown/40' : 'text-brown'}`}>
                      {item.name}
                    </p>
                    {item.note && (
                      <p className="text-[10px] text-brown/50 italic">{item.note}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2" onClick={(event) => event.stopPropagation()}>
                      {item.audioSampleUrl && (
                        <audio
                          data-ingredient-audio
                          src={item.audioSampleUrl}
                          controls
                          preload="none"
                          aria-label={`Original recording for ${item.name}`}
                          className="w-full max-w-[260px]"
                          onPlay={(event) => {
                            if (typeof window !== 'undefined') {
                              window.speechSynthesis.cancel()
                              setIsPlayingTTS(false)
                              setSpeakingIngredientId(null)
                            }
                            document.querySelectorAll<HTMLAudioElement>('[data-ingredient-audio]').forEach((audio) => {
                              if (audio !== event.currentTarget) audio.pause()
                            })
                            audioRef.current?.pause()
                            setIsPlayingOriginal(false)
                          }}
                        />
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleToggleIngredientSpeech(item)}
                        aria-label={`${speakingIngredientId === item.id ? 'Stop speaking' : 'Speak'} ${item.name}`}
                        className={`h-7 rounded-lg px-2 text-[10px] ${
                          speakingIngredientId === item.id
                            ? 'bg-teal text-white border-teal'
                            : 'bg-white text-teal border-teal/40'
                        }`}
                      >
                        {speakingIngredientId === item.id
                          ? <VolumeX className="mr-1 h-3 w-3" />
                          : <Volume2 className="mr-1 h-3 w-3" />}
                        {speakingIngredientId === item.id ? 'Stop speaking' : 'Speak ingredient'}
                      </Button>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold whitespace-nowrap ${
                    checked ? 'line-through text-brown/40' : 'text-saffron-800'
                  }`}>
                    {item.quantity} {item.unit}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        {/* Numbered Steps Section */}
        <section className="bg-white rounded-3xl p-4 border border-sand space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-brown">Step-by-Step Instructions</h3>
            <Badge variant="outline" className="text-[10px] text-teal border-teal/30">
              {recipe.steps.length} steps
            </Badge>
          </div>

          <div className="space-y-4">
            {recipe.steps.map((step) => (
              <div key={step.stepNumber} className="flex gap-3">
                <div className="w-7 h-7 rounded-xl bg-saffron text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
                  {step.stepNumber}
                </div>
                <div className="flex-1 space-y-1.5 pt-0.5">
                  <p className="text-xs text-brown leading-relaxed font-medium">
                    {step.instruction}
                  </p>
                  {step.tip && (
                    <div className="flex items-start gap-1.5 p-2 rounded-xl bg-saffron/10 border border-saffron/20 text-[11px] text-saffron-900">
                      <Sparkles className="w-3.5 h-3.5 text-saffron shrink-0 mt-0.5" />
                      <span>{step.tip}</span>
                    </div>
                  )}
                  {step.duration && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-brown/50 font-medium">
                      <Clock className="w-3 h-3" />
                      {step.duration}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cook's Secrets & Tips */}
        {recipe.tips && recipe.tips.length > 0 && (
          <section className="bg-gradient-to-br from-sand/50 to-cream rounded-3xl p-4 border border-sand space-y-2.5">
            <h3 className="font-bold text-sm text-brown flex items-center gap-1.5">
              <span>💡 Cook&apos;s Heirlooms & Secrets</span>
            </h3>
            <ul className="space-y-2">
              {recipe.tips.map((tip, idx) => (
                <li key={idx} className="text-xs text-brown/80 flex items-start gap-2">
                  <span className="text-saffron font-bold text-sm leading-none">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Community Reviews & Spoken Feedback */}
        <section className="bg-white rounded-3xl p-4 border border-sand space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-brown flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-teal" />
                <span>Cook Reviews ({recipe.reviews.length})</span>
              </h3>
              <p className="text-[11px] text-brown/50">Spoken feedback from real home cooks</p>
            </div>
            <Link href={`/recipe/${recipe.id}/review`}>
              <Button size="sm" variant="outline" className="border-saffron text-saffron text-xs rounded-xl h-8">
                <Mic className="w-3 h-3 mr-1" />
                <span>Leave Review</span>
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {recipe.reviews.map((rev) => (
              <div key={rev.id} className="p-3 rounded-2xl bg-sand/20 border border-sand/50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SuvaiAvatar className="w-6 h-6 rounded-full border border-sand text-[6px]" />
                    <span className="text-xs font-bold text-brown">{rev.author}</span>
                  </div>
                  <div className="flex items-center gap-1 text-saffron text-xs font-bold">
                    <Star className="w-3 h-3 fill-saffron" />
                    <span>{rev.rating}</span>
                  </div>
                </div>
                <p className="text-xs text-brown/80 italic">&ldquo;{rev.text}&rdquo;</p>
                <div className="flex items-center justify-between text-[10px] text-brown/40 pt-1">
                  <span>{rev.date}</span>
                  {rev.isSpoken && (
                    <Badge variant="outline" className="text-[9px] text-teal border-teal/30 py-0">
                      🎙️ Spoken Review
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  )
}
