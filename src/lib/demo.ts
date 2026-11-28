import { SEED_RECIPES, RecipeData } from './constants'

export const DEMO_PROFILE_ID = 'demo-profile-meenakshi'

export const DEMO_USER = {
  id: DEMO_PROFILE_ID,
  name: 'Meenakshi Ammal',
  email: 'demo@suvai.local',
  language: 'ta',
  location: 'Madurai, Tamil Nadu',
  avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  isDemo: true,
}

export function isDemoMode(): boolean {
  return !process.env.GROQ_API_KEY && !process.env.NEXT_PUBLIC_SUPABASE_URL
}
