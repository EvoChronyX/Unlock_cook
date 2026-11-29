import { createClient } from '@/lib/supabase/server'

export interface SessionUser {
  id: string
  name: string
  email?: string
  language: string
  isCook: boolean
  isDemo: false
}

export class AuthenticationError extends Error {
  constructor(message = 'Authentication required') {
    super(message)
    this.name = 'AuthenticationError'
  }
}

export async function getSessionUser(_request?: Request): Promise<SessionUser> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) throw new AuthenticationError()

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('display_name, preferred_language, is_cook')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    console.error('Authenticated user is missing a profile:', profileError)
    throw new Error('User profile is unavailable.')
  }

  return {
    id: user.id,
    name: profile.display_name || user.email?.split('@')[0] || 'Suvai user',
    email: user.email,
    language: profile.preferred_language,
    isCook: profile.is_cook,
    isDemo: false,
  }
}
