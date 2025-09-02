'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Calendar, FileText, ExternalLink } from 'lucide-react'
import { Application, ApplicationStatus } from '@/types/database'

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all')

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/applications')
      if (response.ok) {
        const data = await response.json()
        setApplications(data)
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredApplications = applications.filter(app => 
    statusFilter === 'all' || app.status === statusFilter
  )

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'accepted': return 'bg-green-500 hover:bg-green-600'
      case 'rejected': return 'bg-red-500 hover:bg-red-600'
      case 'waitlisted': return 'bg-yellow-500 hover:bg-yellow-600'
      case 'submitted': return 'bg-blue-500 hover:bg-blue-600'
      case 'in_progress': return 'bg-orange-500 hover:bg-orange-600'
      case 'deferred': return 'bg-purple-500 hover:bg-purple-600'
      default: return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  const calculateProgress = (app: Application) => {
    if (!app.requirements || app.requirements.length === 0) return 0
    const completed = app.requirements.filter(req => req.status === 'completed' || req.status === 'submitted').length
    return Math.round((completed / app.requirements.length) * 100)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleDateString()
  }

  const getDaysUntilDeadline = (deadline?: string) => {
    if (!deadline) return null
    const today = new Date()
    const deadlineDate = new Date(deadline)
    const diffTime = deadlineDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading applications...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Applications</h1>
            <p className="text-gray-600 mt-2">
              Manage and track your university applications
            </p>
          </div>
          <Link href="/applications/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Application
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Filter by status:</span>
              <Select value={statusFilter} onValueChange={(value: ApplicationStatus | 'all') => setStatusFilter(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Applications</SelectItem>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="waitlisted">Waitlisted</SelectItem>
                  <SelectItem value="deferred">Deferred</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-500 mb-6">
                {statusFilter === 'all' 
                  ? "You haven&apos;t created any applications yet. Start by adding your first university application."
                  : `No applications with status "${statusFilter.replace('_', ' ')}".`
                }
              </p>
              <Link href="/applications/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Application
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((application) => {
              const progress = calculateProgress(application)
              const daysUntilDeadline = getDaysUntilDeadline(application.application_deadline)
              
              return (
                <Card key={application.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-3">
                          {application.university?.name}
                          <Badge className={getStatusColor(application.status)}>
                            {application.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </CardTitle>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                          {application.program?.name && (
                            <span>{application.program.name}</span>
                          )}
                          {application.application_deadline && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>Due: {formatDate(application.application_deadline)}</span>
                              {daysUntilDeadline !== null && (
                                <span className={`ml-1 ${daysUntilDeadline < 7 ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                                  ({daysUntilDeadline} days)
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/applications/${application.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                        {application.university?.website_url && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={application.university.website_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {application.notes && (
                        <p className="text-sm text-gray-600">{application.notes}</p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Requirements Progress</span>
                        <span className="text-sm text-gray-600">{progress}% complete</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      
                      {application.requirements && application.requirements.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {application.requirements.slice(0, 4).map((req) => (
                            <Badge 
                              key={req.id} 
                              variant={req.status === 'completed' || req.status === 'submitted' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {req.requirement_name}
                            </Badge>
                          ))}
                          {application.requirements.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{application.requirements.length - 4} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}