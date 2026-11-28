import { DEMO_USER } from './demo'

export interface SessionUser {
  id: string
  name: string
  email?: string
  language: string
  avatarUrl?: string
  isDemo: boolean
}

/**
 * Returns current authenticated user or falls back to standard local Demo User
 */
export async function getSessionUser(request?: Request): Promise<SessionUser> {
  const hasSupabase = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (hasSupabase && request) {
    try {
      const authHeader = request.headers.get('authorization')
      if (authHeader?.startsWith('Bearer ')) {
        // If Bearer token is passed from client Supabase SDK
        const token = authHeader.replace('Bearer ', '')
        // Decode payload if connected
        return {
          id: 'connected-user-1',
          name: 'Connected User',
          language: 'en',
          isDemo: false,
        }
      }
    } catch (e) {
      console.warn('Error reading auth header, using demo user', e)
    }
  }

  // Demo user fallback
  return DEMO_USER
}
