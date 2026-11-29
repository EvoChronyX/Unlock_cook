import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const EventSchema = z.object({
  event_type: z.enum(['view', 'share']),
  request_id: z.string().uuid(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = EventSchema.safeParse(await request.json())
    if (!body.success) {
      return NextResponse.json({ error: 'Event type or request ID is invalid.' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) {
      console.error('Could not verify visitor session for analytics:', authError)
      return NextResponse.json({ error: 'Could not verify the current session.' }, { status: 401 })
    }

    const { error } = await supabase.from('analytics_events').insert({
      recipe_id: id,
      user_id: user?.id ?? null,
      event_type: body.data.event_type,
      request_id: body.data.request_id,
    })

    if (error?.code === '23505') {
      return NextResponse.json({ success: true, duplicate: true })
    }
    if (error) {
      console.error('Analytics event insert failed:', error)
      return NextResponse.json({ error: 'Event could not be recorded.' }, { status: 500 })
    }
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message.includes('not configured')) {
      return NextResponse.json({ error: 'Analytics need Supabase configuration.' }, { status: 503 })
    }
    console.error('Analytics event request failed:', error)
    return NextResponse.json({ error: 'Event could not be recorded.' }, { status: 500 })
  }
}
