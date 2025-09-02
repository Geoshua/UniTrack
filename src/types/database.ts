export type UserRole = 'student' | 'parent' | 'teacher' | 'admin'

export type ApplicationStatus = 
  | 'not_started' 
  | 'in_progress' 
  | 'submitted' 
  | 'accepted' 
  | 'rejected' 
  | 'waitlisted' 
  | 'deferred'

export type RequirementStatus = 'not_started' | 'in_progress' | 'completed' | 'submitted'

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  phone?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface UserRelationship {
  id: string
  parent_id: string
  student_id: string
  relationship_type: string
  created_at: string
}

export interface University {
  id: string
  name: string
  location?: string
  country: string
  website_url?: string
  acceptance_rate?: number
  tuition_in_state?: number
  tuition_out_state?: number
  ranking_national?: number
  ranking_global?: number
  description?: string
  logo_url?: string
  created_at: string
  updated_at: string
}

export interface Program {
  id: string
  university_id: string
  name: string
  degree_type: string
  duration_years?: number
  description?: string
  requirements?: string[]
  created_at: string
  university?: University
}

export interface Application {
  id: string
  student_id: string
  university_id: string
  program_id?: string
  status: ApplicationStatus
  application_deadline?: string
  submitted_at?: string
  decision_date?: string
  notes?: string
  essay_prompts?: string[]
  application_fee?: number
  priority_ranking?: number
  created_at: string
  updated_at: string
  university?: University
  program?: Program
  requirements?: ApplicationRequirement[]
}

export interface ApplicationRequirement {
  id: string
  application_id: string
  requirement_name: string
  requirement_type: string
  description?: string
  status: RequirementStatus
  due_date?: string
  submitted_at?: string
  document_url?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface TestScore {
  id: string
  student_id: string
  test_type: string
  score: number
  max_score: number
  test_date?: string
  retake_planned: boolean
  notes?: string
  created_at: string
}

export interface Deadline {
  id: string
  student_id: string
  application_id?: string
  title: string
  description?: string
  due_date: string
  reminder_date?: string
  completed: boolean
  created_at: string
  updated_at: string
  application?: Application
}

export interface ParentNote {
  id: string
  parent_id: string
  student_id: string
  application_id?: string
  note: string
  created_at: string
  application?: Application
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'deadline' | 'success'
  read: boolean
  action_url?: string
  created_at: string
}