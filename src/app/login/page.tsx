'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mail, User, ArrowLeft, ChefHat, Star } from 'lucide-react'

function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get('redirect') || '/'
  const redirectTo = redirectParam.startsWith('/') && !redirectParam.startsWith('//')
    ? redirectParam
    : '/'

  const { loginWithEmail, signUpWithEmail, loginWithGoogle, authError } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'signup') {
        const needsFollowUp = await signUpWithEmail(email.trim(), password, name.trim())
        if (needsFollowUp) {
          setMessage('To sign up without an email link, disable Confirm email in your Supabase Email provider settings. If you already have an account, choose Sign In.')
        } else {
          router.replace(redirectTo)
        }
      } else {
        await loginWithEmail(email.trim(), password)
        router.replace(redirectTo)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not complete authentication.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    try {
      await loginWithGoogle(redirectTo)
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Could not start Google sign-in.')
    }
  }

  return (
    <div className="max-w-md mx-auto pt-4 pb-12 space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005B9A] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
        {/* Branding Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-1.5">
            <span className="text-2xl font-black text-[#FFA400]">சுவை</span>
            <span className="text-2xl font-black text-[#005B9A]">Suvai</span>
          </div>
          <h1 className="text-xl font-bold text-[#2D2A26]">
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
            Browsing &amp; cooking recipes is always free. Sign in to post reviews or become a Chef!
          </p>
        </div>

        {(authError || searchParams.get('error')) && (
          <p role="alert" className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
            {searchParams.get('error') || authError}
          </p>
        )}

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F7F7F7] rounded-2xl border border-gray-200">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
              setMessage('')
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white text-[#005B9A] shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
              setMessage('')
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-white text-[#005B9A] shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Google Sign-In Button */}
        <Button
          type="button"
          variant="outline"
          onClick={() => void handleGoogleSignIn()}
          className="w-full h-12 rounded-2xl border-gray-300 bg-white hover:bg-[#F7F7F7] text-[#2D2A26] font-semibold text-sm flex items-center justify-center gap-3 shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Continue with Google</span>
        </Button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-medium text-gray-400 uppercase">
            or with email
          </span>
          <div className="border-t border-gray-200 w-full" />
        </div>

        {/* Email and password form */}
        <form onSubmit={(event) => void handleEmailSubmit(event)} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-semibold text-gray-700">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g. Meenakshi Sundaram"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="pl-10 h-11 rounded-xl bg-[#F7F7F7] border-gray-200 text-sm"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-gray-700">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="pl-10 h-11 rounded-xl bg-[#F7F7F7] border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-gray-700">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              className="h-11 rounded-xl bg-[#F7F7F7] border-gray-200 text-sm"
            />
          </div>

          {mode === 'signup' && (
            <p className="text-[11px] text-gray-500">
              For instant signup without an email link, turn off email confirmation in Supabase Auth settings.
            </p>
          )}

          {(error || message) && (
            <p className={`text-xs font-semibold p-2.5 rounded-xl border ${
              error
                ? 'text-red-600 bg-red-50 border-red-200'
                : 'text-green-700 bg-green-50 border-green-200'
            }`}>
              {error || message}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-[#FFA400] hover:bg-[#E08F00] text-white font-bold rounded-2xl text-sm shadow-md"
          >
            {isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign in with email' : 'Create account'}
          </Button>
        </form>

        {/* Perks Info */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-[11px] text-gray-600">
          <div className="flex items-center gap-1.5 bg-[#00A896]/10 p-2 rounded-xl text-[#006B60]">
            <Star className="w-3.5 h-3.5 text-[#FFA400] fill-[#FFA400] shrink-0" />
            <span>Post dish reviews</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#005B9A]/10 p-2 rounded-xl text-[#005B9A]">
            <ChefHat className="w-3.5 h-3.5 text-[#005B9A] shrink-0" />
            <span>Unlock Become Chef</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <AppShell hideNav>
      <Suspense fallback={<div className="py-20 text-center text-sm text-gray-500">Loading...</div>}>
        <LoginFormContent />
      </Suspense>
    </AppShell>
  )
}
