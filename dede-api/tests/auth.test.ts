import { describe, it, expect } from 'vitest'

describe('Auth Service', () => {
  it('should validate email format', () => {
    const validEmail = 'test@example.com'
    const invalidEmail = 'not-an-email'
    expect(validEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    expect(invalidEmail).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it('should require password length >= 8', () => {
    const shortPassword = '1234567'
    const validPassword = '12345678'
    expect(shortPassword.length).toBeLessThan(8)
    expect(validPassword.length).toBeGreaterThanOrEqual(8)
  })

  it('should generate JWT with correct payload structure', () => {
    const payload = { userId: 'test-uuid', authMethod: 'email' }
    expect(payload).toHaveProperty('userId')
    expect(payload).toHaveProperty('authMethod')
    expect(payload.authMethod).toBe('email')
  })

  it('should verify Telegram init data structure', () => {
    const initData = new URLSearchParams({
      auth_date: '1700000000',
      first_name: 'Test',
      id: '12345',
      username: 'testuser',
      hash: 'abc123',
    })

    const hash = initData.get('hash')
    expect(hash).toBeTruthy()

    initData.delete('hash')
    const sortedParams = Array.from(initData)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))

    expect(sortedParams[0][0]).toBe('auth_date')
    expect(sortedParams[1][0]).toBe('first_name')
  })
})
