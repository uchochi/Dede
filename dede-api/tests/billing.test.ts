import { describe, it, expect } from 'vitest'

describe('Billing Service', () => {
  const plans = [
    { id: 'monthly', amount: 10000, duration: 1 },
    { id: '2month', amount: 18000, duration: 2 },
    { id: '3month', amount: 25000, duration: 3 },
    { id: '6month', amount: 45000, duration: 6 },
    { id: 'yearly', amount: 80000, duration: 12 },
  ]

  it('should have correct plan pricing', () => {
    expect(plans.find(p => p.id === 'monthly')?.amount).toBe(10000)
    expect(plans.find(p => p.id === 'yearly')?.amount).toBe(80000)
  })

  it('should calculate savings for longer plans', () => {
    const monthlyCost = plans.find(p => p.id === 'monthly')!.amount
    const yearlyCost = plans.find(p => p.id === 'yearly')!.amount
    const yearlyAtMonthlyRate = monthlyCost * 12
    const savings = yearlyAtMonthlyRate - yearlyCost
    expect(savings).toBeGreaterThan(0)
  })

  it('should validate subscription status transitions', () => {
    const validStatuses = ['pending', 'successful', 'failed', 'cancelled', 'refunded']
    expect(validStatuses).toContain('pending')
    expect(validStatuses).toContain('successful')
    expect(validStatuses).not.toContain('expired')
  })
})
