/**
 * Server-side environment helpers.
 * These functions are safe to call in Server Components and API Routes.
 * Never import this file in client components.
 */

export const hasGroq = (): boolean => !!process.env.GROQ_API_KEY

export const hasSupabase = (): boolean =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isDemoMode = (): boolean => !process.env.GROQ_API_KEY

export const GROQ_MODEL: string =
  process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile'

export const SUPABASE_URL: string =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

export const SUPABASE_ANON_KEY: string =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export const APP_URL: string =
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
