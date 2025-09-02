'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { 
  CalendarIcon, 
  FileText, 
  Upload, 
  ExternalLink, 
  Save, 
  CheckCircle, 
  Clock,
  AlertCircle,
  ArrowLeft 
} from 'lucide-react'
import Link from 'next/link'
import { Application, ApplicationRequirement, RequirementStatus } from '@/types/database'
import { format } from 'date-fns'

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = useState<Application | null>(null)
  const [requirements, setRequirements] = useState<ApplicationRequirement[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newRequirement, setNewRequirement] = useState({
    name: '',
    type: '',
    description: '',
    due_date: undefined as Date | undefined,
  })

  useEffect(() => {
    if (params.id) {
      fetchApplicationDetail()
    }
  }, [params.id])

  const fetchApplicationDetail = async () => {
    try {
      const response = await fetch(`/api/applications/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setApplication(data)
        setRequirements(data.requirements || [])
      } else if (response.status === 404) {
        router.push('/applications')
      }
    } catch (error) {
      console.error('Error fetching application:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateRequirement = async (requirementId: string, updates: Partial<ApplicationRequirement>) => {
    try {
      setSaving(true)
      const response = await fetch(`/api/applications/${params.id}/requirements/${requirementId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (response.ok) {
        const updatedRequirement = await response.json()
        setRequirements(prev => 
          prev.map(req => req.id === requirementId ? updatedRequirement : req)
        )
      }
    } catch (error) {
      console.error('Error updating requirement:', error)
    } finally {
      setSaving(false)
    }
  }

  const addRequirement = async () => {
    if (!newRequirement.name.trim()) return

    try {
      const response = await fetch(`/api/applications/${params.id}/requirements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requirement_name: newRequirement.name,
          requirement_type: newRequirement.type,
          description: newRequirement.description,
          due_date: newRequirement.due_date?.toISOString().split('T')[0],
        }),
      })

      if (response.ok) {
        const newReq = await response.json()
        setRequirements(prev => [...prev, newReq])
        setNewRequirement({ name: '', type: '', description: '', due_date: undefined })
      }
    } catch (error) {
      console.error('Error adding requirement:', error)
    }
  }

  const getStatusIcon = (status: RequirementStatus) => {
    switch (status) {
      case 'completed':
      case 'submitted':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'in_progress':
        return <Clock className="h-5 w-5 text-orange-600" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />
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

  const calculateProgress = () => {
    if (requirements.length === 0) return 0
    const completed = requirements.filter(req => req.status === 'completed' || req.status === 'submitted').length
    return Math.round((completed / requirements.length) * 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading application details...</div>
      </div>
    )
  }

  if (!application) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2">Application Not Found</h2>
            <p className="text-gray-600 mb-4">The application you&apos;re looking for doesn&apos;t exist.</p>
            <Link href="/applications">
              <Button>Back to Applications</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/applications">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{application.university?.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              <Badge className={getStatusColor(application.status)}>
                {application.status.replace('_', ' ').toUpperCase()}
              </Badge>
              {application.program?.name && (
                <span className="text-gray-600">{application.program.name}</span>
              )}
              {application.application_deadline && (
                <span className="text-gray-600">
                  Due: {format(new Date(application.application_deadline), 'MMM dd, yyyy')}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Requirements Checklist */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Application Requirements</CardTitle>
                    <CardDescription>
                      Track your progress on each requirement
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Progress</div>
                    <div className="flex items-center gap-2">
                      <Progress value={calculateProgress()} className="w-24" />
                      <span className="text-sm font-medium">{calculateProgress()}%</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requirements.map((requirement) => (
                    <Card key={requirement.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          {getStatusIcon(requirement.status)}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-semibold">{requirement.requirement_name}</h3>
                              <Select 
                                value={requirement.status} 
                                onValueChange={(value: RequirementStatus) => 
                                  updateRequirement(requirement.id, { status: value })
                                }
                              >
                                <SelectTrigger className="w-[140px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="not_started">Not Started</SelectItem>
                                  <SelectItem value="in_progress">In Progress</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="submitted">Submitted</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            {requirement.description && (
                              <p className="text-sm text-gray-600 mb-2">{requirement.description}</p>
                            )}
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {requirement.due_date && (
                                <div className="flex items-center gap-2 text-sm">
                                  <CalendarIcon className="h-4 w-4" />
                                  <span>Due: {format(new Date(requirement.due_date), 'MMM dd, yyyy')}</span>
                                </div>
                              )}
                              {requirement.submitted_at && (
                                <div className="flex items-center gap-2 text-sm text-green-600">
                                  <CheckCircle className="h-4 w-4" />
                                  <span>Submitted: {format(new Date(requirement.submitted_at), 'MMM dd, yyyy')}</span>
                                </div>
                              )}
                            </div>

                            {requirement.notes && (
                              <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                                {requirement.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Add New Requirement */}
                  <Card className="border-dashed border-2">
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-4">Add Custom Requirement</h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="req-name">Requirement Name</Label>
                            <Input
                              id="req-name"
                              value={newRequirement.name}
                              onChange={(e) => setNewRequirement(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="e.g., Personal Statement"
                            />
                          </div>
                          <div>
                            <Label htmlFor="req-type">Type</Label>
                            <Select 
                              value={newRequirement.type} 
                              onValueChange={(value) => setNewRequirement(prev => ({ ...prev, type: value }))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="essay">Essay</SelectItem>
                                <SelectItem value="transcript">Transcript</SelectItem>
                                <SelectItem value="recommendation">Recommendation Letter</SelectItem>
                                <SelectItem value="test_score">Test Score</SelectItem>
                                <SelectItem value="portfolio">Portfolio</SelectItem>
                                <SelectItem value="interview">Interview</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="req-description">Description (optional)</Label>
                          <Textarea
                            id="req-description"
                            value={newRequirement.description}
                            onChange={(e) => setNewRequirement(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Additional details about this requirement"
                            rows={2}
                          />
                        </div>
                        <div className="flex gap-4">
                          <div>
                            <Label>Due Date (optional)</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal">
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {newRequirement.due_date ? format(newRequirement.due_date, 'PPP') : 'Select date'}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <Calendar
                                  mode="single"
                                  selected={newRequirement.due_date}
                                  onSelect={(date) => setNewRequirement(prev => ({ ...prev, due_date: date }))}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                        <Button 
                          onClick={addRequirement}
                          disabled={!newRequirement.name.trim()}
                          className="w-full"
                        >
                          Add Requirement
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Application Info Sidebar */}
          <div>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Application Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">University</Label>
                  <p className="font-semibold">{application.university?.name}</p>
                  <p className="text-sm text-gray-600">{application.university?.location}</p>
                </div>
                
                {application.program && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Program</Label>
                    <p className="font-semibold">{application.program.name}</p>
                    <p className="text-sm text-gray-600">{application.program.degree_type}</p>
                  </div>
                )}
                
                <div>
                  <Label className="text-sm font-medium text-gray-600">Status</Label>
                  <Badge className={getStatusColor(application.status)}>
                    {application.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>

                {application.application_deadline && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Application Deadline</Label>
                    <p className="font-semibold flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4" />
                      {format(new Date(application.application_deadline), 'MMM dd, yyyy')}
                    </p>
                  </div>
                )}

                {application.application_fee && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Application Fee</Label>
                    <p className="font-semibold">
                      ${application.application_fee.toLocaleString()}
                    </p>
                  </div>
                )}

                {application.priority_ranking && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Priority</Label>
                    <p className="font-semibold">
                      {application.priority_ranking}/10
                    </p>
                  </div>
                )}

                {application.university?.website_url && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={application.university.website_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Visit University Website
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Progress Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Progress Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-1">
                      {calculateProgress()}%
                    </div>
                    <p className="text-sm text-gray-600">Complete</p>
                    <Progress value={calculateProgress()} className="mt-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-lg">
                        {requirements.filter(r => r.status === 'completed' || r.status === 'submitted').length}
                      </div>
                      <p className="text-gray-600">Completed</p>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-lg">
                        {requirements.filter(r => r.status === 'in_progress').length}
                      </div>
                      <p className="text-gray-600">In Progress</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}