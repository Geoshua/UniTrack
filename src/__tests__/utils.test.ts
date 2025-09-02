// Simple utility test to verify Jest is working
describe('Utility Tests', () => {
  it('should add two numbers correctly', () => {
    expect(1 + 1).toBe(2)
  })

  it('should format currency correctly', () => {
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(amount)
    }

    expect(formatCurrency(50000)).toBe('$50,000')
  })

  it('should calculate percentage correctly', () => {
    const calculatePercentage = (completed: number, total: number) => {
      if (total === 0) return 0
      return Math.round((completed / total) * 100)
    }

    expect(calculatePercentage(3, 10)).toBe(30)
    expect(calculatePercentage(0, 10)).toBe(0)
    expect(calculatePercentage(10, 10)).toBe(100)
  })
})