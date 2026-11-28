'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/layout/AppShell'
import { SEED_RECIPES, RECIPE_CATEGORIES, RecipeCategory, SUPPORTED_LANGUAGES, LanguageCode } from '@/lib/constants'
import { RecipeCard } from '@/components/recipe/RecipeCard'
import { Search, Mic, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('all')
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('All')
  const [isVoiceSearching, setIsVoiceSearching] = useState(false)

  // Filter logic
  const filteredRecipes = useMemo(() => {
    return SEED_RECIPES.filter((r) => {
      const matchLang = selectedLanguage === 'all' || r.language === selectedLanguage
      const matchCat = selectedCategory === 'All' || r.category === selectedCategory
      const query = searchQuery.toLowerCase().trim()
      const matchQuery =
        !query ||
        r.title.toLowerCase().includes(query) ||
        (r.titleOriginal && r.titleOriginal.toLowerCase().includes(query)) ||
        r.description.toLowerCase().includes(query) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(query)) ||
        r.cook.name.toLowerCase().includes(query)
      return matchLang && matchCat && matchQuery
    })
  }, [searchQuery, selectedLanguage, selectedCategory])

  const triggerVoiceSearch = () => {
    if (typeof window === 'undefined') return
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported on this browser.')
      return
    }

    try {
      const rec = new SpeechRecognition()
      rec.lang = selectedLanguage === 'ta' ? 'ta-IN' : selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'
      rec.onstart = () => setIsVoiceSearching(true)
      rec.onresult = (e: any) => {
        const spoken = e.results[0][0].transcript
        setSearchQuery(spoken)
        setIsVoiceSearching(false)
      }
      rec.onerror = () => setIsVoiceSearching(false)
      rec.onend = () => setIsVoiceSearching(false)
      rec.start()
    } catch (e) {
      setIsVoiceSearching(false)
    }
  }

  return (
    <AppShell headerTitle="Explore Recipes">
      <div className="space-y-5 pt-2 pb-12 max-w-lg mx-auto">
        {/* Search Bar with Voice Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-brown/40 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search recipes, ingredients, cooks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-11 h-12 bg-white border-sand rounded-2xl text-sm placeholder:text-brown/40 shadow-sm focus-visible:ring-saffron"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 p-1 text-brown/50 hover:text-brown"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={triggerVoiceSearch}
              className={`absolute right-3.5 p-1.5 rounded-full transition-all ${
                isVoiceSearching ? 'bg-red-500 text-white animate-pulse' : 'text-saffron hover:bg-saffron/10'
              }`}
              title="Voice Search"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
        </div>

        {isVoiceSearching && (
          <div className="p-2 bg-saffron/10 border border-saffron/30 rounded-xl text-center text-xs font-semibold text-saffron-900 animate-fade-in">
            🎙️ Listening... Speak the dish or ingredient name
          </div>
        )}

        {/* Language Filter */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelectedLanguage(lang.code as LanguageCode)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedLanguage === lang.code
                    ? 'bg-teal text-white shadow-sm'
                    : 'bg-white text-brown/80 border border-sand hover:bg-sand/30'
                }`}
              >
                {lang.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {RECIPE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-saffron text-white shadow-sm'
                  : 'bg-sand/50 text-brown/70 hover:bg-sand'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results Count & Grid */}
        <div className="flex items-center justify-between text-xs text-brown/60 px-1">
          <span>Found {filteredRecipes.length} dishes</span>
          {(searchQuery || selectedLanguage !== 'all' || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedLanguage('all')
                setSelectedCategory('All')
              }}
              className="text-teal font-semibold hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredRecipes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-sand p-6 space-y-3">
            <div className="text-5xl">🍲</div>
            <h3 className="font-bold text-base text-brown">No recipes found</h3>
            <p className="text-xs text-brown/60 max-w-xs mx-auto">
              We couldn&apos;t find any recipes matching &ldquo;{searchQuery}&rdquo;. Try another dish or share your own!
            </p>
            <Link href="/share">
              <Button className="bg-saffron hover:bg-saffron-600 text-white font-bold text-xs rounded-xl h-10 px-4 mt-2">
                <Mic className="w-3.5 h-3.5 mr-1.5" />
                <span>Speak this Recipe</span>
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
