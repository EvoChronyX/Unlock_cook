'use client'

import { AlertTriangle } from 'lucide-react'

interface DemoModeBannerProps {
  show?: boolean
  message?: string
}

export function DemoModeBanner({
  show = true,
  message = 'Running in Demo Mode – no API keys configured. Add GROQ_API_KEY and NEXT_PUBLIC_SUPABASE_URL to .env.local to unlock all features.',
}: DemoModeBannerProps) {
  if (!show) return null

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
      <p className="leading-relaxed">{message}</p>
    </div>
  )
}
