import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const upcoming = searchParams.get('upcoming') === 'true'

    // Get user profile to check role
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    let query = supabase
      .from('deadlines')
      .select(`
        *,
        application:applications(
          *,
          university:universities(*)
        )
      `)

    // If student, only show their deadlines
    if (userProfile?.role === 'student') {
      query = query.eq('student_id', user.id)
    }
    // If parent, show deadlines of their children
    else if (userProfile?.role === 'parent') {
      const { data: relationships } = await supabase
        .from('user_relationships')
        .select('student_id')
        .eq('parent_id', user.id)
      
      const studentIds = relationships?.map(r => r.student_id) || []
      query = query.in('student_id', studentIds)
    }

    // Filter for upcoming deadlines if requested
    if (upcoming) {
      const today = new Date().toISOString().split('T')[0]
      query = query
        .gte('due_date', today)
        .eq('completed', false)
        .order('due_date', { ascending: true })
        .limit(10)
    } else {
      query = query.order('due_date', { ascending: true })
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only students can create deadlines for themselves
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userProfile?.role !== 'student') {
      return NextResponse.json({ error: 'Only students can create deadlines' }, { status: 403 })
    }

    const deadlineData = await request.json()
    
    const { data, error } = await supabase
      .from('deadlines')
      .insert([{
        ...deadlineData,
        student_id: user.id,
      }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}