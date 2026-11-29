import { NextResponse } from 'next/server'
import { AuthenticationError, getSessionUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const user = await getSessionUser()
    if (user.isCook) return NextResponse.json({ isCook: true })

    const supabase = await createClient()
    const { error } = await supabase.rpc('become_cook')
    if (error) {
      console.error('Could not update cook role:', error)
      return NextResponse.json({ error: 'Could not enable Chef Mode.' }, { status: 500 })
    }

    return NextResponse.json({ isCook: true })
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Authentication is not configured.' }, { status: 503 })
    }
    console.error('Become-chef request failed:', error)
    return NextResponse.json({ error: 'Could not enable Chef Mode.' }, { status: 500 })
  }
}
