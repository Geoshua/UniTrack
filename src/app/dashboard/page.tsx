'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Plus, Calendar, Bell, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Application, Deadline } from '@/types/database'

export default function DashboardPage() {
  const { user, userProfile, loading: authLoading } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [deadlines, setDeadlines] = useState<Deadline[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user && !authLoading) {
      fetchData()
    }
  }, [user, authLoading])

  const fetchData = async () => {
    try {
      // Fetch applications
      const appsResponse = await fetch('/api/applications')
      if (appsResponse.ok) {
        const appsData = await appsResponse.json()
        setApplications(appsData)
      }

      // Fetch upcoming deadlines
      const deadlinesResponse = await fetch('/api/deadlines?upcoming=true')
      if (deadlinesResponse.ok) {
        const deadlinesData = await deadlinesResponse.json()
        setDeadlines(deadlinesData)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-500'
      case 'rejected': return 'bg-red-500'
      case 'waitlisted': return 'bg-yellow-500'
      case 'submitted': return 'bg-blue-500'
      case 'in_progress': return 'bg-orange-500'
      default: return 'bg-gray-500'
    }
  }

  const calculateProgress = (app: Application) => {
    if (!app.requirements) return 0
    const completed = app.requirements.filter(req => req.status === 'completed' || req.status === 'submitted').length
    return Math.round((completed / app.requirements.length) * 100)
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {userProfile?.first_name}!
            </h1>
            <p className="text-gray-600 mt-2">
              Track your university applications and stay on top of deadlines
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/applications/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Application
              </Button>
            </Link>
            <Button variant="outline" onClick={() => {/* TODO: Add notification panel */}}>
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold">{applications.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Upcoming Deadlines</p>
                  <p className="text-2xl font-bold">{deadlines.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Submitted</p>
                  <p className="text-2xl font-bold">
                    {applications.filter(app => app.status === 'submitted').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">📝</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">In Progress</p>
                  <p className="text-2xl font-bold">
                    {applications.filter(app => app.status === 'in_progress').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Applications */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>
                  Your latest university applications and their progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No applications yet</p>
                    <Link href="/applications/new">
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Your First Application
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.slice(0, 5).map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-semibold">{app.university?.name}</h3>
                          <p className="text-sm text-gray-600">{app.program?.name}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className={getStatusColor(app.status)}>
                              {app.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                            {app.application_deadline && (
                              <span className="text-sm text-gray-500">
                                Due: {new Date(app.application_deadline).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600 mb-1">Progress</div>
                          <Progress value={calculateProgress(app)} className="w-20" />
                        </div>
                      </div>
                    ))}
                    {applications.length > 5 && (
                      <div className="text-center pt-4">
                        <Link href="/applications">
                          <Button variant="outline">View All Applications</Button>
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Deadlines */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Deadlines</CardTitle>
                <CardDescription>
                  Don&apos;t miss these important dates
                </CardDescription>
              </CardHeader>
              <CardContent>
                {deadlines.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No upcoming deadlines</p>
                ) : (
                  <div className="space-y-3">
                    {deadlines.slice(0, 5).map((deadline) => (
                      <div key={deadline.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{deadline.title}</p>
                          <p className="text-xs text-gray-600">
                            {deadline.application?.university?.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {new Date(deadline.due_date).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {Math.ceil((new Date(deadline.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}