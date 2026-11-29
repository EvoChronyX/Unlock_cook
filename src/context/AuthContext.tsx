'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

export interface UserProfile {
  id: string
  name: string
  email: string
  is_cook: boolean
  provider: 'email' | 'google'
}

interface AuthContextType {
  user: UserProfile | null
  isLoggedIn: boolean
  isCook: boolean
  isLoading: boolean
  authError: string | null
  loginWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<boolean>
  loginWithGoogle: (redirectTo?: string) => Promise<void>
  becomeChef: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function mapUser(user: User, profile: {
  display_name: string
  is_cook: boolean
}): UserProfile {
  return {
    id: user.id,
    name: profile.display_name || user.email?.split('@')[0] || 'Suvai user',
    email: user.email ?? '',
    is_cook: profile.is_cook,
    provider: user.app_metadata.provider === 'google' ? 'google' : 'email',
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  const isSessionMissingError = (error: unknown): boolean =>
    error instanceof Error && error.name === 'AuthSessionMissingError'

  const loadProfile = useCallback(async (supabase: ReturnType<typeof createClient>, authUser: User | null) => {
    if (!authUser) {
      setUser(null)
      setAuthError(null)
      return
    }

    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('display_name, is_cook')
        .eq('id', authUser.id)
        .single()

      if (error || !profile) {
        console.error('Could not load user profile:', error)
        setAuthError(error ? `Your account profile could not be loaded: ${error.message}` : 'Your account profile could not be loaded.')
        setUser(null)
        return
      }

      setUser(mapUser(authUser, profile))
      setAuthError(null)
    } catch (error) {
      console.error('Could not load user profile:', error)
      setAuthError(error instanceof Error
        ? `Could not contact Supabase while loading your profile: ${error.message}`
        : 'Could not contact Supabase while loading your profile.')
      setUser(null)
    }
  }, [])

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>
    try {
      supabase = createClient()
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication is not configured.')
      setIsLoading(false)
      return
    }

    let mounted = true
    void supabase.auth.getUser()
      .then(async ({ data: { user: authUser }, error }) => {
        if (!mounted) return
        if (error) {
          if (isSessionMissingError(error)) {
            console.debug('Auth session check: no active signed-in session.')
            setAuthError(null)
            setUser(null)
            return
          }
          console.error('Could not read Supabase session:', error)
          setAuthError(`Could not verify your session: ${error.message}`)
          setUser(null)
          return
        }
        await loadProfile(supabase, authUser)
      })
      .catch((error: unknown) => {
        if (!mounted) return
        if (isSessionMissingError(error)) {
          console.debug('Auth session check: no active signed-in session.')
          setAuthError(null)
          setUser(null)
          return
        }
        console.error('Could not read Supabase session:', error)
        setAuthError(error instanceof Error
          ? `Could not contact Supabase while verifying your session: ${error.message}`
          : 'Could not contact Supabase while verifying your session.')
        setUser(null)
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      window.setTimeout(() => {
        if (mounted) void loadProfile(supabase, session?.user ?? null)
      }, 0)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const loginWithEmail = async (email: string, password: string) => {
    setAuthError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        throw new Error('Email or password is incorrect. If you are new, choose Sign Up first.')
      }
      throw error
    }
  }

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    setAuthError(null)
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    if (error) throw error
    return !data.session
  }

  const loginWithGoogle = async (redirectTo = '/') => {
    setAuthError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    })
    if (error) throw error
  }

  const becomeChef = async () => {
    const response = await fetch('/api/profile/become-chef', { method: 'POST' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Could not enable Chef Mode.')
    setUser((current) => current ? { ...current, is_cook: true } : current)
  }

  const logout = async () => {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isCook: !!user?.is_cook,
        isLoading,
        authError,
        loginWithEmail,
        signUpWithEmail,
        loginWithGoogle,
        becomeChef,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
