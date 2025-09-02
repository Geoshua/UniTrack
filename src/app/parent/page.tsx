'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { User, Calendar, FileText, MessageSquare } from 'lucide-react'
import { Application, User as AppUser, ParentNote } from '@/types/database'

export default function ParentDashboardPage() {
  const { userProfile } = useAuth()
  const [students, setStudents] = useState<AppUser[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState<string>('')
  const [applications, setApplications] = useState<Application[]>([])
  const [notes, setNotes] = useState<ParentNote[]>([])
  const [newNote, setNewNote] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userProfile?.role === 'parent') {
      fetchStudents()
    }
  }, [userProfile])

  useEffect(() => {
    if (selectedStudentId) {
      fetchStudentData()
    }
  }, [selectedStudentId])

  const fetchStudents = async () => {
    try {
      const response = await fetch('/api/users/students')
      if (response.ok) {
        const data = await response.json()
        setStudents(data)
        if (data.length > 0) {
          setSelectedStudentId(data[0].id)
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudentData = async () => {
    try {
      // Fetch applications for selected student
      const appsResponse = await fetch(`/api/applications?student_id=${selectedStudentId}`)
      if (appsResponse.ok) {
        const appsData = await appsResponse.json()
        setApplications(appsData)
      }

      // Fetch parent notes for selected student
      const notesResponse = await fetch(`/api/parent-notes?student_id=${selectedStudentId}`)
      if (notesResponse.ok) {
        const notesData = await notesResponse.json()
        setNotes(notesData)
      }
    } catch (error) {
      console.error('Error fetching student data:', error)
    }
  }

  const addNote = async (applicationId?: string) => {
    if (!newNote.trim()) return

    try {
      const response = await fetch('/api/parent-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudentId,
          application_id: applicationId,
          note: newNote,
        }),
      })

      if (response.ok) {
        setNewNote('')
        fetchStudentData() // Refresh notes
      }
    } catch (error) {
      console.error('Error adding note:', error)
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
    if (!app.requirements || app.requirements.length === 0) return 0
    const completed = app.requirements.filter(req => req.status === 'completed' || req.status === 'submitted').length
    return Math.round((completed / app.requirements.length) * 100)
  }

  if (userProfile?.role !== 'parent') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600">This page is only accessible to parents.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    )
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Parent Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Monitor your child&apos;s university application progress
            </p>
          </div>
        </div>

        {students.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Connected</h3>
              <p className="text-gray-500">
                You don&apos;t have any students connected to your account yet. 
                Ask your child to add you as a parent in their profile settings.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Student Selection */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">Viewing data for:</span>
                  <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                    <SelectTrigger className="w-[250px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.first_name} {student.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {selectedStudent && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Applications Overview */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        {selectedStudent.first_name}&apos;s Applications
                      </CardTitle>
                      <CardDescription>
                        Overview of all university applications
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {applications.length === 0 ? (
                        <div className="text-center py-8">
                          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                          <p className="text-gray-500">No applications yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {applications.map((app) => (
                            <div key={app.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h3 className="font-semibold">{app.university?.name}</h3>
                                  <p className="text-sm text-gray-600">{app.program?.name}</p>
                                </div>
                                <Badge className={getStatusColor(app.status)}>
                                  {app.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                              </div>
                              
                              <div className="space-y-2">
                                {app.application_deadline && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <Calendar className="h-4 w-4" />
                                    <span>Deadline: {new Date(app.application_deadline).toLocaleDateString()}</span>
                                  </div>
                                )}
                                
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium">Progress</span>
                                  <span className="text-sm text-gray-600">{calculateProgress(app)}%</span>
                                </div>
                                <Progress value={calculateProgress(app)} className="h-2" />

                                {/* Add Note for this Application */}
                                <div className="pt-2">
                                  <div className="flex gap-2">
                                    <Textarea
                                      placeholder="Add a note about this application..."
                                      value={newNote}
                                      onChange={(e) => setNewNote(e.target.value)}
                                      className="flex-1"
                                      rows={2}
                                    />
                                    <Button 
                                      size="sm" 
                                      onClick={() => addNote(app.id)}
                                      disabled={!newNote.trim()}
                                    >
                                      <MessageSquare className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Notes Section */}
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle>My Notes</CardTitle>
                      <CardDescription>
                        Your notes about {selectedStudent.first_name}&apos;s applications
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {/* Add General Note */}
                      <div className="space-y-4 mb-6">
                        <Textarea
                          placeholder="Add a general note..."
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          rows={3}
                        />
                        <Button 
                          onClick={() => addNote()}
                          disabled={!newNote.trim()}
                          className="w-full"
                        >
                          Add Note
                        </Button>
                      </div>

                      {/* Recent Notes */}
                      <div className="space-y-3">
                        {notes.length === 0 ? (
                          <p className="text-gray-500 text-center py-4 text-sm">No notes yet</p>
                        ) : (
                          notes.slice(0, 10).map((note) => (
                            <div key={note.id} className="bg-gray-50 rounded-lg p-3">
                              <p className="text-sm">{note.note}</p>
                              <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                                <span>{new Date(note.created_at).toLocaleDateString()}</span>
                                {note.application && (
                                  <span>{note.application.university?.name}</span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}