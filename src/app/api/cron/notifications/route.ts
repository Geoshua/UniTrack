import { NextResponse } from 'next/server'
import { createDeadlineNotifications } from '@/lib/notifications'

export async function GET() {
  try {
    // This endpoint should be called by a cron job (e.g., Vercel Cron)
    // In production, you might want to add authentication for this endpoint
    
    await createDeadlineNotifications()
    
    return NextResponse.json({ 
      success: true, 
      message: 'Deadline notifications processed',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error in notifications cron job:', error)
    return NextResponse.json(
      { error: 'Failed to process notifications' },
      { status: 500 }
    )
  }
}