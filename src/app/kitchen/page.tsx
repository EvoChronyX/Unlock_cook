'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AppShell } from '@/components/layout/AppShell'
import { SuvaiAvatar } from '@/components/ui/SuvaiAvatar'
import { useAuth } from '@/context/AuthContext'
import type { RecipeData } from '@/lib/constants'
import { ChefHat, Eye, Flame, Star, Share2, Mic, ArrowRight, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface DashboardData {
  metrics: {
    totalRecipes: number
    totalViews: number
    totalCooked: number
    totalShares: number
    totalReviews: number
    avgRating: number | null
  }
  recipes: RecipeData[]
  reviews: Array<{
    recipeTitle: string
    rating: number
    reviewText: string
    language: string
    createdAt: string
    author: string
  }>
}

export default function KitchenPage() {
  const { user, isLoggedIn, isCook, isLoading: isAuthLoading, authError } = useAuth()
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [savedRecipes, setSavedRecipes] = useState<RecipeData[]>([])
  const [savedError, setSavedError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthLoading || !isCook) return

    const controller = new AbortController()
    setIsLoading(true)
    fetch('/api/dashboard', { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as DashboardData | { error?: string }
        if (!response.ok) throw new Error('error' in result ? result.error || 'Dashboard unavailable.' : 'Dashboard unavailable.')
        setDashboard(result as DashboardData)
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof Error && requestError.name === 'AbortError') return
        setError(requestError instanceof Error ? requestError.message : 'Dashboard unavailable.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [isAuthLoading, isCook])

  useEffect(() => {
    if (isAuthLoading || !isLoggedIn) return

    const controller = new AbortController()
    fetch('/api/saved-recipes', { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as { recipes?: RecipeData[]; error?: string }
        if (!response.ok) throw new Error(result.error || 'Saved recipes are unavailable.')
        setSavedRecipes(result.recipes || [])
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof Error && requestError.name === 'AbortError') return
        setSavedError(requestError instanceof Error ? requestError.message : 'Saved recipes are unavailable.')
      })
    return () => controller.abort()
  }, [isAuthLoading, isLoggedIn])

  const metrics = dashboard?.metrics

  return (
    <AppShell headerTitle="My Kitchen">
      <div className="space-y-6 pt-2 pb-12 max-w-lg mx-auto">
        {authError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {authError}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}
        {savedError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {savedError}
          </p>
        )}

        <div className="p-5 rounded-3xl bg-gradient-to-br from-sand/70 via-cream to-saffron/10 border border-sand space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SuvaiAvatar className="w-14 h-14 rounded-2xl border-2 border-saffron text-xs shadow-sm" />
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-bold text-base text-brown">{user?.name || 'My Kitchen'}</h2>
                  {isCook && (
                    <Badge className="bg-saffron text-white text-[10px] px-1.5 py-0 font-semibold">
                      Chef
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-brown/60">{user?.email || 'Your personal cooking space'}</p>
                <p className="text-[10px] text-teal font-semibold mt-0.5">
                  {isCook ? `${metrics?.totalRecipes ?? 0} published recipes` : 'Home cook community'}
                </p>
              </div>
            </div>
            {!isLoggedIn ? (
              <Link href="/login?redirect=%2Fkitchen">
                <Button size="sm" className="bg-saffron text-white rounded-xl h-9 text-xs">Sign in</Button>
              </Link>
            ) : isCook ? (
              <Link href="/share">
                <Button size="sm" className="bg-saffron hover:bg-saffron-600 text-white rounded-xl h-9 font-bold text-xs shadow-md">
                  <Mic className="w-3.5 h-3.5 mr-1" />
                  <span>Speak Recipe</span>
                </Button>
              </Link>
            ) : (
              <span className="text-xs text-brown/60">Use “Become Chef” to publish</span>
            )}
          </div>

          {isCook && (
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-sand/60 text-center">
              {[
                { label: 'Views', value: metrics?.totalViews, icon: Eye },
                { label: 'Cooked', value: metrics?.totalCooked, icon: Flame },
                { label: 'Shares', value: metrics?.totalShares, icon: Share2 },
                { label: 'Reviews', value: metrics?.totalReviews, icon: MessageSquare },
                { label: 'Avg Rating', value: metrics?.avgRating ?? '—', icon: Star },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="p-2.5 rounded-2xl bg-white border border-sand/70">
                  <div className="flex items-center justify-center text-teal mb-1"><Icon className="w-3.5 h-3.5" /></div>
                  <p className="font-extrabold text-sm text-brown">{isLoading ? '…' : value ?? 0}</p>
                  <p className="text-[9px] text-brown/50 font-medium">{label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {!isLoggedIn ? (
          <div className="rounded-3xl bg-white border border-sand p-6 text-center space-y-3">
            <h2 className="font-bold text-brown">Sign in to see your kitchen</h2>
            <p className="text-xs text-brown/60">Your recipes and cooking activity are linked to your account.</p>
          </div>
        ) : !isCook ? (
          <div className="rounded-3xl bg-white border border-sand p-6 text-center space-y-3">
            <ChefHat className="w-8 h-8 text-saffron mx-auto" />
            <h2 className="font-bold text-brown">Your regular user account is ready</h2>
            <p className="text-xs text-brown/60">
              You can browse and cook recipes. Confirm “Become Chef” in the header when you want to publish recipes.
            </p>
          </div>
        ) : (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-brown">My Published Recipes</h2>
                <span className="text-xs text-brown/50">{metrics?.totalRecipes ?? 0} recipes</span>
              </div>
              {isLoading ? (
                <p className="rounded-2xl bg-white p-6 text-center text-sm text-brown/60">Loading your recipes...</p>
              ) : dashboard?.recipes.length ? (
                dashboard.recipes.map((recipe) => (
                  <div key={recipe.id} className="p-3.5 rounded-2xl bg-white border border-sand shadow-sm space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-sand/40 shrink-0">
                        <Image src={recipe.image} alt={recipe.title} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <Badge className="bg-teal text-white text-[9px] py-0 px-1.5">{recipe.language.toUpperCase()}</Badge>
                          <Badge variant="outline" className="text-[9px] py-0 border-sand text-brown/60">{recipe.category}</Badge>
                        </div>
                        <h3 className="font-bold text-sm text-brown truncate">{recipe.title}</h3>
                        <p className="text-[10px] text-brown/50">{recipe.steps.length} steps · {recipe.reviewCount} reviews</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-sand/50 text-brown/70">
                      <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-teal" />{recipe.viewCount} views</span>
                      <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-saffron" />{recipe.cookedCount} cooked</span>
                      <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-saffron text-saffron" />{recipe.rating.toFixed(1)}</span>
                      <Link href={`/recipe/${recipe.id}`} className="text-teal hover:underline flex items-center gap-0.5">
                        View <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-white border border-sand p-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-brown">No published recipes yet</p>
                  <p className="text-xs text-brown/60">Your dashboard will show real recipe activity after your first publish.</p>
                  <Link href="/share" className="inline-block">
                    <Button className="bg-saffron text-white text-xs">Share your first recipe</Button>
                  </Link>
                </div>
              )}
            </section>

            <section className="rounded-3xl bg-white border border-sand p-4 space-y-3">
              <h2 className="font-bold text-brown">Recent Reviews</h2>
              {dashboard?.reviews.length ? dashboard.reviews.map((review, index) => (
                <div key={`${review.recipeTitle}-${review.createdAt}-${index}`} className="border-t border-sand pt-3">
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="font-semibold text-brown">{review.recipeTitle}</span>
                    <span className="text-saffron font-bold">{review.rating}/5</span>
                  </div>
                  <p className="mt-1 text-xs text-brown/70">{review.reviewText}</p>
                  <p className="mt-1 text-[10px] text-brown/50">{review.author} · {new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
              )) : <p className="text-xs text-brown/60">No reviews yet.</p>}
            </section>
          </>
        )}

        {isLoggedIn && (
          <section className="rounded-3xl bg-white border border-sand p-4 space-y-3">
            <h2 className="font-bold text-brown">Saved Recipes</h2>
            {savedRecipes.length ? savedRecipes.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipe/${recipe.id}`}
                className="flex items-center gap-3 border-t border-sand pt-3"
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-sand/40 shrink-0">
                  <Image src={recipe.image} alt={recipe.title} fill className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brown">{recipe.title}</p>
                  <p className="text-[10px] text-brown/50">{recipe.cook.name} · {recipe.category}</p>
                </div>
              </Link>
            )) : <p className="text-xs text-brown/60">Save a published recipe to see it here.</p>}
          </section>
        )}
      </div>
    </AppShell>
  )
}
