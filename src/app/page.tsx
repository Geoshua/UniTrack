'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GraduationCap, Users, FileText, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <GraduationCap className="h-12 w-12 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">UniTracker</h1>
          </div>
          <h2 className="text-2xl text-gray-700 mb-4">
            University Application Tracking System
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Streamline your university application process. Track deadlines, manage requirements, 
            and keep parents informed with our comprehensive tracking system.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Application Management</CardTitle>
              <CardDescription>
                Track all your university applications in one place with detailed progress monitoring
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Calendar className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Deadline Tracking</CardTitle>
              <CardDescription>
                Never miss important deadlines with automated reminders and calendar integration
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Parent Access</CardTitle>
              <CardDescription>
                Keep parents informed with read-only access to track progress and add notes
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Get Started Today</CardTitle>
            <CardDescription className="text-center">
              Create your account and start organizing your university applications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/signup">
              <Button className="w-full" size="lg">
                Create Account
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="w-full" size="lg">
                Sign In
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-500">
          <p>&copy; 2025 UniTracker. Built with Next.js and Supabase.</p>
        </div>
      </div>
    </div>
  )
}