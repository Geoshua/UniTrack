import { createClient } from '@/lib/supabase-server'

export async function createDeadlineNotifications() {
  const supabase = await createClient()

  try {
    // Get deadlines that are coming up in the next 7 days and haven't been completed
    const sevenDaysFromNow = new Date()
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7)
    
    const { data: upcomingDeadlines, error: deadlinesError } = await supabase
      .from('deadlines')
      .select(`
        *,
        application:applications(
          *,
          university:universities(*)
        )
      `)
      .lte('due_date', sevenDaysFromNow.toISOString().split('T')[0])
      .eq('completed', false)

    if (deadlinesError) {
      console.error('Error fetching deadlines:', deadlinesError)
      return
    }

    // Create notifications for each upcoming deadline
    for (const deadline of upcomingDeadlines || []) {
      const daysUntil = Math.ceil(
        (new Date(deadline.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      )

      // Check if we already sent a notification for this deadline recently
      const { data: existingNotification } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', deadline.student_id)
        .like('title', `%${deadline.title}%`)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours
        .single()

      if (existingNotification) {
        continue // Skip if we already sent a notification recently
      }

      let notificationType = 'deadline'
      let title = ''
      let message = ''

      if (daysUntil <= 0) {
        title = `🚨 Deadline Today: ${deadline.title}`
        message = `Your deadline "${deadline.title}" is due today!`
        notificationType = 'warning'
      } else if (daysUntil === 1) {
        title = `⏰ Deadline Tomorrow: ${deadline.title}`
        message = `Your deadline "${deadline.title}" is due tomorrow!`
        notificationType = 'warning'
      } else if (daysUntil <= 3) {
        title = `📅 Upcoming Deadline: ${deadline.title}`
        message = `Your deadline "${deadline.title}" is due in ${daysUntil} days.`
      } else {
        title = `📋 Reminder: ${deadline.title}`
        message = `Your deadline "${deadline.title}" is due in ${daysUntil} days.`
      }

      if (deadline.application) {
        message += ` (${deadline.application.university?.name})`
      }

      // Create the notification
      await supabase
        .from('notifications')
        .insert([{
          user_id: deadline.student_id,
          title,
          message,
          type: notificationType,
          action_url: deadline.application_id ? `/applications/${deadline.application_id}` : '/deadlines',
        }])
    }

    // Also check for application deadlines
    const { data: applicationDeadlines, error: appsError } = await supabase
      .from('applications')
      .select(`
        *,
        university:universities(*)
      `)
      .lte('application_deadline', sevenDaysFromNow.toISOString().split('T')[0])
      .in('status', ['not_started', 'in_progress'])

    if (appsError) {
      console.error('Error fetching application deadlines:', appsError)
      return
    }

    for (const application of applicationDeadlines || []) {
      if (!application.application_deadline) continue

      const daysUntil = Math.ceil(
        (new Date(application.application_deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      )

      // Check if we already sent a notification for this application recently
      const { data: existingNotification } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', application.student_id)
        .like('title', `%${application.university?.name}%`)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .single()

      if (existingNotification) {
        continue
      }

      let title = ''
      let message = ''
      let notificationType = 'deadline'

      if (daysUntil <= 0) {
        title = `🚨 Application Due Today: ${application.university?.name}`
        message = `Your application to ${application.university?.name} is due today!`
        notificationType = 'warning'
      } else if (daysUntil === 1) {
        title = `⏰ Application Due Tomorrow: ${application.university?.name}`
        message = `Your application to ${application.university?.name} is due tomorrow!`
        notificationType = 'warning'
      } else if (daysUntil <= 7) {
        title = `📅 Application Deadline Approaching: ${application.university?.name}`
        message = `Your application to ${application.university?.name} is due in ${daysUntil} days.`
      }

      if (title && message) {
        await supabase
          .from('notifications')
          .insert([{
            user_id: application.student_id,
            title,
            message,
            type: notificationType,
            action_url: `/applications/${application.id}`,
          }])
      }
    }

    console.log('Deadline notifications created successfully')
  } catch (error) {
    console.error('Error creating deadline notifications:', error)
  }
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  const supabase = await createClient()

  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)
      .eq('user_id', userId)

    if (error) {
      console.error('Error marking notification as read:', error)
    }
  } catch (error) {
    console.error('Error marking notification as read:', error)
  }
}