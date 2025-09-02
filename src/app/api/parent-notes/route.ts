import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify user is a parent
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userProfile?.role !== 'parent') {
      return NextResponse.json({ error: 'Only parents can access notes' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('student_id')

    let query = supabase
      .from('parent_notes')
      .select(`
        *,
        application:applications(
          *,
          university:universities(*)
        )
      `)
      .eq('parent_id', user.id)

    if (studentId) {
      query = query.eq('student_id', studentId)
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

    // Verify user is a parent
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userProfile?.role !== 'parent') {
      return NextResponse.json({ error: 'Only parents can create notes' }, { status: 403 })
    }

    const noteData = await request.json()

    // Verify the parent has access to this student
    const { data: relationship } = await supabase
      .from('user_relationships')
      .select('id')
      .eq('parent_id', user.id)
      .eq('student_id', noteData.student_id)
      .single()

    if (!relationship) {
      return NextResponse.json({ error: 'You do not have access to this student' }, { status: 403 })
    }
    
    const { data, error } = await supabase
      .from('parent_notes')
      .insert([{
        ...noteData,
        parent_id: user.id,
      }])
      .select(`
        *,
        application:applications(
          *,
          university:universities(*)
        )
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