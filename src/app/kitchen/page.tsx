'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AppShell } from '@/components/layout/AppShell'
import { SEED_RECIPES, RecipeData } from '@/lib/constants'
import {
  ChefHat,
  Eye,
  Flame,
  Star,
  Share2,
  Bookmark,
  Plus,
  Mic,
  ArrowRight,
  Sparkles,
  TrendingUp,
  MessageSquare,
  Award
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function KitchenPage() {
  const [activeTab, setActiveTab] = useState<'shared' | 'saved'>('shared')
  const [customRecipes, setCustomRecipes] = useState<RecipeData[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('suvai_custom_recipes')
      if (stored) {
        setCustomRecipes(JSON.parse(stored))
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  // Aggregate community stats for demo user
  const allMyRecipes = [...customRecipes, SEED_RECIPES[0]] // Meenakshi's Rasam is associated with demo cook
  const totalViews = allMyRecipes.reduce((acc, r) => acc + r.viewCount, 0)
  const totalCooked = allMyRecipes.reduce((acc, r) => acc + r.cookedCount, 0)
  const totalShares = allMyRecipes.reduce((acc, r) => acc + r.shareCount, 0)
  const avgRating = (
    allMyRecipes.reduce((acc, r) => acc + r.rating, 0) / (allMyRecipes.length || 1)
  ).toFixed(1)

  return (
    <AppShell headerTitle="My Kitchen">
      <div className="space-y-6 pt-2 pb-12 max-w-lg mx-auto">
        {/* Profile Card Header */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-sand/70 via-cream to-saffron/10 border border-sand space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-saffron shadow-sm">
                <Image
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"
                  alt="Profile"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-bold text-base text-brown">Meenakshi Ammal</h2>
                  <Badge className="bg-saffron text-white text-[10px] px-1.5 py-0 font-semibold">
                    Master Cook
                  </Badge>
                </div>
                <p className="text-xs text-brown/60">Madurai, Tamil Nadu</p>
                <p className="text-[10px] text-teal font-semibold mt-0.5">
                  Mother tongue: தமிழ் (Tamil)
                </p>
              </div>
            </div>

            <Link href="/share">
              <Button size="sm" className="bg-saffron hover:bg-saffron-600 text-white rounded-xl h-9 font-bold text-xs shadow-md">
                <Plus className="w-3.5 h-3.5 mr-1" />
                <span>Speak Recipe</span>
              </Button>
            </Link>
          </div>

          {/* 4 Metric Cards */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-sand/60 text-center">
            <div className="p-2.5 rounded-2xl bg-white border border-sand/70">
              <div className="flex items-center justify-center text-teal mb-1">
                <Eye className="w-3.5 h-3.5" />
              </div>
              <p className="font-extrabold text-sm text-brown">{totalViews}</p>
              <p className="text-[9px] text-brown/50 font-medium">Views</p>
            </div>

            <div className="p-2.5 rounded-2xl bg-white border border-sand/70">
              <div className="flex items-center justify-center text-saffron mb-1">
                <Flame className="w-3.5 h-3.5 fill-saffron" />
              </div>
              <p className="font-extrabold text-sm text-brown">{totalCooked}</p>
              <p className="text-[9px] text-brown/50 font-medium">Cooked</p>
            </div>

            <div className="p-2.5 rounded-2xl bg-white border border-sand/70">
              <div className="flex items-center justify-center text-saffron mb-1">
                <Star className="w-3.5 h-3.5 fill-saffron" />
              </div>
              <p className="font-extrabold text-sm text-brown">{avgRating}</p>
              <p className="text-[9px] text-brown/50 font-medium">Avg Rating</p>
            </div>

            <div className="p-2.5 rounded-2xl bg-white border border-sand/70">
              <div className="flex items-center justify-center text-teal mb-1">
                <Share2 className="w-3.5 h-3.5" />
              </div>
              <p className="font-extrabold text-sm text-brown">{totalShares}</p>
              <p className="text-[9px] text-brown/50 font-medium">Shares</p>
            </div>
          </div>
        </div>

        {/* Tab Switcher: Recipes Shared vs Saved */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-sand/40 rounded-2xl border border-sand">
          <button
            onClick={() => setActiveTab('shared')}
            className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'shared'
                ? 'bg-white text-saffron-800 shadow-sm'
                : 'text-brown/70 hover:text-brown'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>My Spoken Recipes ({allMyRecipes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-white text-saffron-800 shadow-sm'
                : 'text-brown/70 hover:text-brown'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Recipes (2)</span>
          </button>
        </div>

        {/* Tab 1: My Spoken Recipes */}
        {activeTab === 'shared' && (
          <div className="space-y-3">
            {allMyRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="p-3.5 rounded-2xl bg-white border border-sand shadow-sm space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-sand/40 shrink-0">
                    <Image
                      src={recipe.image}
                      alt={recipe.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <Badge className="bg-teal text-white text-[9px] py-0 px-1.5">
                        {recipe.language.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] py-0 border-sand text-brown/60">
                        {recipe.category}
                      </Badge>
                    </div>
                    <h3 className="font-bold text-xs sm:text-sm text-brown truncate">
                      {recipe.title}
                    </h3>
                    <p className="text-[10px] text-brown/50">
                      Spoken on 26 Nov 2026 &bull; {recipe.steps.length} Steps
                    </p>
                  </div>
                </div>

                {/* Per-Recipe Performance Row */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-sand/50 text-brown/70">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-teal" />
                      {recipe.viewCount} views
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-saffron fill-saffron" />
                      {recipe.cookedCount} cooked
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-saffron-800">
                      <Star className="w-3.5 h-3.5 fill-saffron text-saffron" />
                      {recipe.rating.toFixed(1)}
                    </span>
                  </div>

                  <Link
                    href={`/recipe/${recipe.id}`}
                    className="text-xs font-semibold text-teal hover:underline flex items-center gap-0.5"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}

            <Link href="/share" className="block pt-2">
              <Button className="w-full h-12 bg-saffron hover:bg-saffron-600 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2">
                <Mic className="w-4 h-4" />
                <span>Record Another Heirloomed Recipe</span>
              </Button>
            </Link>
          </div>
        )}

        {/* Tab 2: Saved Recipes */}
        {activeTab === 'saved' && (
          <div className="space-y-3">
            {[SEED_RECIPES[2], SEED_RECIPES[4]].map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipe/${recipe.id}`}
                className="group block p-3.5 rounded-2xl bg-white border border-sand hover:border-saffron/40 shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-sand/40 shrink-0">
                    <Image
                      src={recipe.image}
                      alt={recipe.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Badge className="bg-teal text-white text-[9px] py-0 px-1.5 mb-0.5">
                      {recipe.language.toUpperCase()}
                    </Badge>
                    <h3 className="font-bold text-xs sm:text-sm text-brown truncate">
                      {recipe.title}
                    </h3>
                    <p className="text-[10px] text-brown/50">Cook: {recipe.cook.name}</p>
                    <div className="flex items-center gap-2 text-[10px] text-saffron-800 font-semibold mt-1">
                      <span className="flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-saffron" />
                        {recipe.rating.toFixed(1)}
                      </span>
                      <span>&bull;</span>
                      <span>{recipe.cookTime} min</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-brown/30 group-hover:text-saffron transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
