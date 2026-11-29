'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AppShell } from '@/components/layout/AppShell'
import { SUPPORTED_LANGUAGES, LanguageCode } from '@/lib/constants'
import { useRecipes } from '@/hooks/use-recipes'
import { Award, Flame, ChefHat, Star, Clock, ArrowRight, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

type RankingTab = 'top_rated' | 'most_cooked' | 'trending'

export default function RankingsPage() {
  const [activeTab, setActiveTab] = useState<RankingTab>('top_rated')
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('all')

  const { recipes: rankedRecipes, isLoading, error } = useRecipes({
    sort: activeTab,
    language: selectedLanguage,
    limit: 100,
  })

  return (
    <AppShell headerTitle="Top Recipes Leaderboard">
      <div className="space-y-6 pt-2 pb-12 max-w-lg mx-auto">
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}
        {/* Header Hero */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-sand/80 to-cream border border-sand space-y-2">
          <div className="flex items-center gap-2 text-saffron">
            <Trophy className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Community Standings</span>
          </div>
          <h1 className="text-xl font-extrabold text-brown">
            Indian Kitchen Rankings
          </h1>
          <p className="text-xs text-brown/70 leading-relaxed">
            Ranked by Bayesian weighted reviews (min 3 reviews threshold) and confirmed community cooking completions.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-sand/40 rounded-2xl border border-sand">
          <button
            onClick={() => setActiveTab('top_rated')}
            className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'top_rated'
                ? 'bg-white text-saffron-800 shadow-sm'
                : 'text-brown/70 hover:text-brown'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-saffron text-saffron" />
            <span>Top Rated</span>
          </button>
          <button
            onClick={() => setActiveTab('most_cooked')}
            className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'most_cooked'
                ? 'bg-white text-saffron-800 shadow-sm'
                : 'text-brown/70 hover:text-brown'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5 text-teal" />
            <span>Most Cooked</span>
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'trending'
                ? 'bg-white text-saffron-800 shadow-sm'
                : 'text-brown/70 hover:text-brown'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-saffron" />
            <span>Trending</span>
          </button>
        </div>

        {/* Language Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code as LanguageCode)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedLanguage === lang.code
                  ? 'bg-teal text-white shadow-sm'
                  : 'bg-white text-brown/70 border border-sand hover:bg-sand/30'
              }`}
            >
              {lang.nativeLabel}
            </button>
          ))}
        </div>

        {/* Ranked List */}
        {isLoading ? (
          <p className="rounded-2xl bg-white p-8 text-center text-sm text-brown/60">Loading rankings...</p>
        ) : rankedRecipes.length === 0 ? (
          <p className="rounded-2xl bg-white p-8 text-center text-sm text-brown/60">
            {error || 'Recipes will appear here after cooks publish them.'}
          </p>
        ) : <div className="space-y-3">
          {rankedRecipes.map((recipe, index) => {
            const rank = index + 1
            const medal =
              rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`

            return (
              <Link
                key={recipe.id}
                href={`/recipe/${recipe.id}`}
                className="group p-3.5 rounded-2xl bg-white border border-sand hover:border-saffron/40 shadow-sm flex items-center gap-3.5 transition-all active:scale-[0.99]"
              >
                {/* Rank Medal / Number */}
                <div className="w-9 h-9 rounded-xl bg-sand/30 flex items-center justify-center font-black text-sm shrink-0 border border-sand/50">
                  {medal}
                </div>

                {/* Recipe Thumbnail */}
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-sand/40 shrink-0">
                  <Image
                    src={recipe.image}
                    alt={recipe.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-teal text-white text-[9px] py-0 px-1.5 font-semibold">
                      {recipe.language.toUpperCase()}
                    </Badge>
                    <span className="text-[10px] text-brown/50">{recipe.cook.name}</span>
                  </div>

                  <h3 className="font-bold text-xs sm:text-sm text-brown truncate group-hover:text-saffron-700 transition-colors">
                    {recipe.title}
                  </h3>

                  {/* Metrics */}
                  <div className="flex items-center gap-3 text-[11px] text-brown/60">
                    <span className="flex items-center gap-1 font-semibold text-saffron-800">
                      <Star className="w-3 h-3 fill-saffron text-saffron" />
                      <span>{recipe.rating.toFixed(1)}</span>
                      <span className="text-[9px] text-brown/40 font-normal">
                        ({recipe.reviewCount})
                      </span>
                    </span>

                    <span className="flex items-center gap-1">
                      <ChefHat className="w-3 h-3 text-teal" />
                      <span>{recipe.cookedCount} cooked</span>
                    </span>

                    <span className="text-[9px] text-teal font-medium">
                      Score: {activeTab === 'top_rated' ? recipe.bayesianRating.toFixed(2) : activeTab === 'most_cooked' ? `${recipe.cookedCount} completions` : `${recipe.trendScore} pts`}
                    </span>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-brown/30 group-hover:text-saffron group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            )
          })}
        </div>}
      </div>
    </AppShell>
  )
}
