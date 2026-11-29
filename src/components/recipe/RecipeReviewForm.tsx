'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mic, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { RecipeData } from '@/lib/constants'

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

interface RecipeReviewFormProps {
  recipe: Pick<RecipeData, 'id' | 'language' | 'title'>
  returnTo: string
  variant?: 'light' | 'dark'
}

export function RecipeReviewForm({
  recipe,
  returnTo,
  variant = 'light',
}: RecipeReviewFormProps) {
  const router = useRouter()
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState('')
  const isDark = variant === 'dark'

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`suvai_pending_review:${recipe.id}`)
      if (saved) {
        const draft = JSON.parse(saved) as { rating?: number; text?: string }
        if (draft.rating) setRating(draft.rating)
        if (draft.text) setReviewText(draft.text)
      }
    } catch (storageError) {
      console.error('Could not restore pending review:', storageError)
    }
  }, [recipe.id])

  const startRecording = () => {
    if (isRecording) return

    const speechWindow = window as Window & {
      SpeechRecognition?: BrowserRecognitionConstructor
      webkitSpeechRecognition?: BrowserRecognitionConstructor
    }
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
    if (!Recognition) {
      setError('Speech recognition is not supported. Type your review below instead.')
      return
    }

    try {
      const recognition = new Recognition()
      recognition.lang = recipe.language === 'ta' ? 'ta-IN' : recipe.language === 'hi' ? 'hi-IN' : 'en-IN'
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setReviewText(transcript)
        setIsRecording(false)
        setError('')
        void fetch('/api/recipes/reviews/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript, language: recipe.language }),
        }).then(async (response) => {
          const result = await response.json() as {
            rating?: number
            rating_was_spoken?: boolean
            review_text?: string
            error?: string
          }
          if (!response.ok) throw new Error(result.error || 'Could not structure the spoken review.')
          if (result.rating) setRating(result.rating)
          if (result.review_text) setReviewText(result.review_text)
          if (result.rating_was_spoken === false) {
            setError('No rating was clearly spoken. Confirm or change the selected stars.')
          }
        }).catch((extractError: unknown) => {
          setError(
            extractError instanceof Error
              ? extractError.message
              : 'Could not structure the spoken review. You can edit it manually.'
          )
        })
      }
      recognition.onerror = () => {
        setIsRecording(false)
        setError('Could not recognize speech. You can type your review below.')
      }
      recognition.onend = () => setIsRecording(false)
      setIsRecording(true)
      recognition.start()
    } catch (recordingError) {
      setIsRecording(false)
      setError(recordingError instanceof Error ? recordingError.message : 'Could not start speech recognition.')
    }
  }

  const submitReview = async () => {
    if (!reviewText.trim()) return

    setError('')
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/recipes/${recipe.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          review_text: reviewText.trim(),
          language: recipe.language,
        }),
      })
      const result = await response.json() as { error?: string }
      if (response.status === 401) {
        sessionStorage.setItem(`suvai_pending_review:${recipe.id}`, JSON.stringify({
          rating,
          text: reviewText,
        }))
        router.push(`/login?redirect=${encodeURIComponent(returnTo)}`)
        return
      }
      if (!response.ok) throw new Error(result.error || 'Review could not be saved.')

      sessionStorage.removeItem(`suvai_pending_review:${recipe.id}`)
      setIsSubmitted(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Review could not be saved.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className={`rounded-xl border p-4 text-sm font-semibold ${
        isDark
          ? 'border-teal/40 bg-teal/20 text-teal-200'
          : 'border-teal-200 bg-teal-50 text-teal-800'
      }`}>
        Thank you! Your review of {recipe.title} has been recorded.
      </div>
    )
  }

  return (
    <div className={`space-y-4 rounded-2xl border p-4 ${
      isDark ? 'border-white/10 bg-white/5 text-white' : 'border-gray-200 bg-white text-[#2D2A26]'
    }`}>
      <div>
        <h2 className={`text-sm font-bold ${isDark ? 'text-saffron' : 'text-[#005B9A]'}`}>
          Share your review
        </h2>
        <p className={`mt-1 text-xs ${isDark ? 'text-white/60' : 'text-gray-500'}`}>
          Type your feedback or record it in your own words.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs">Rating:</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`Rate ${star} out of 5 stars`}
              aria-pressed={star === rating}
              onClick={() => setRating(star)}
              className="p-1 hover:scale-110 transition-transform"
            >
              <Star className={`h-5 w-5 ${
                star <= rating
                  ? 'fill-saffron text-saffron'
                  : isDark ? 'text-white/30' : 'text-gray-300'
              }`} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Button
          type="button"
          onClick={startRecording}
          className={`w-full h-11 rounded-xl text-xs font-bold ${
            isRecording ? 'bg-red-600 text-white animate-pulse' : ''
          }`}
        >
          <Mic className="mr-2 h-4 w-4" />
          {isRecording ? 'Recording... Say your review' : 'Speak your review'}
        </Button>

        <textarea
          value={reviewText}
          onChange={(event) => setReviewText(event.target.value)}
          placeholder="Type or correct your review..."
          rows={4}
          maxLength={2000}
          className={`w-full rounded-xl border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-saffron ${
            isDark
              ? 'border-white/15 bg-black/40 text-white placeholder:text-white/40'
              : 'border-gray-200 bg-white text-[#2D2A26] placeholder:text-gray-400'
          }`}
        />
      </div>

      {error && (
        <p role="alert" className={`text-xs ${isDark ? 'text-red-300' : 'text-red-600'}`}>
          {error}
        </p>
      )}
      <Button
        type="button"
        onClick={() => void submitReview()}
        disabled={!reviewText.trim() || isSubmitting}
        className={`w-full text-xs font-bold ${
          isDark ? 'bg-teal text-white hover:bg-teal-600' : ''
        }`}
      >
        {isSubmitting ? 'Saving review...' : 'Confirm and Submit Review'}
      </Button>
    </div>
  )
}
