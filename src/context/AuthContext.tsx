'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export interface UserProfile {
  id: string
  name: string
  email: string
  avatarUrl: string
  is_cook: boolean
  provider: 'email' | 'google'
}

interface AuthContextType {
  user: UserProfile | null
  isLoggedIn: boolean
  isCook: boolean
  isLoading: boolean
  loginWithEmail: (email: string, name?: string) => void
  loginWithGoogle: () => void
  becomeChef: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'suvai_auth_user'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setUser(JSON.parse(saved))
      }
    } catch (e) {
      console.error('Failed to read auth state:', e)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const persistUser = (profile: UserProfile | null) => {
    setUser(profile)
    try {
      if (profile) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch (e) {
      console.error('Failed to persist auth state:', e)
    }
  }

  const loginWithEmail = (email: string, name?: string) => {
    const derivedName = name?.trim() || email.split('@')[0] || 'Home Foodie'
    persistUser({
      id: `user-${Date.now()}`,
      name: derivedName,
      email,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      is_cook: false,
      provider: 'email',
    })
  }

  const loginWithGoogle = () => {
    persistUser({
      id: `google-${Date.now()}`,
      name: 'Priya Sundaram',
      email: 'priya.sundaram@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      is_cook: false,
      provider: 'google',
    })
  }

  const becomeChef = () => {
    if (!user) return
    persistUser({
      ...user,
      is_cook: true,
    })
  }

  const logout = () => {
    persistUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isCook: !!user?.is_cook,
        isLoading,
        loginWithEmail,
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
