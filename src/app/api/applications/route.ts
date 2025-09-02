import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile to check role
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    let query = supabase
      .from('applications')
      .select(`
        *,
        university:universities(*),
        program:programs(*),
        requirements:application_requirements(*)
      `)

    // If student, only show their applications
    if (userProfile?.role === 'student') {
      query = query.eq('student_id', user.id)
    }
    // If parent, show applications of their children
    else if (userProfile?.role === 'parent') {
      const { data: relationships } = await supabase
        .from('user_relationships')
        .select('student_id')
        .eq('parent_id', user.id)
      
      const studentIds = relationships?.map(r => r.student_id) || []
      query = query.in('student_id', studentIds)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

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

    // Only students can create applications
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userProfile?.role !== 'student') {
      return NextResponse.json({ error: 'Only students can create applications' }, { status: 403 })
    }

    const applicationData = await request.json()
    
    const { data, error } = await supabase
      .from('applications')
      .insert([{
        ...applicationData,
        student_id: user.id,
      }])
      .select(`
        *,
        university:universities(*),
        program:programs(*)
      `)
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