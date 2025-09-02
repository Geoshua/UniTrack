import { render, screen } from '@testing-library/react'
import { Navigation } from '@/components/Navigation'

// Mock the useAuth hook
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    userProfile: { 
      first_name: 'John', 
      last_name: 'Doe',
      email: 'john@example.com',
      role: 'student'
    },
    signOut: jest.fn(),
  }),
}))

// Mock fetch for notifications
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve([]),
  })
) as jest.Mock

describe('Navigation Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear()
  })

  it('renders navigation links', () => {
    render(<Navigation />)
    
    expect(screen.getByText('UniTracker')).toBeInTheDocument()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Applications')).toBeInTheDocument()
    expect(screen.getByText('Universities')).toBeInTheDocument()
    expect(screen.getByText('Deadlines')).toBeInTheDocument()
  })

  it('displays user avatar with initials', () => {
    render(<Navigation />)
    
    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('shows notification bell', () => {
    render(<Navigation />)
    
    const bellButton = screen.getByRole('button')
    expect(bellButton).toBeInTheDocument()
  })
})