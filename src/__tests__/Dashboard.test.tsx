import { render, screen } from '@testing-library/react'
import DashboardPage from '@/app/dashboard/page'

// Mock the useAuth hook
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'test@example.com' },
    userProfile: { 
      id: '1', 
      email: 'test@example.com', 
      first_name: 'John', 
      last_name: 'Doe',
      role: 'student'
    },
    loading: false,
    signOut: jest.fn(),
  }),
}))

describe('Dashboard Page', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear()
  })

  it('renders welcome message with user name', () => {
    render(<DashboardPage />)
    
    expect(screen.getByText('Welcome back, John!')).toBeInTheDocument()
  })

  it('displays quick stats cards', () => {
    render(<DashboardPage />)
    
    expect(screen.getByText('Total Applications')).toBeInTheDocument()
    expect(screen.getByText('Upcoming Deadlines')).toBeInTheDocument()
    expect(screen.getByText('Submitted')).toBeInTheDocument()
    expect(screen.getByText('In Progress')).toBeInTheDocument()
  })

  it('shows add application button', () => {
    render(<DashboardPage />)
    
    expect(screen.getByRole('link', { name: /add application/i })).toBeInTheDocument()
  })
})