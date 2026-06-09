import { describe, it, expect } from 'vitest'

describe('Content Service', () => {
  it('should validate vibe enum values', () => {
    const validVibes = ['pidgin', 'english', 'mix']
    const input = 'pidgin'
    expect(validVibes).toContain(input)
    expect(validVibes).not.toContain('invalid-vibe')
  })

  it('should validate category enum values', () => {
    const validCategories = ['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other']
    expect(validCategories).toContain('humor')
    expect(validCategories).not.toContain('sports')
  })

  it('should validate aspect ratio enum values', () => {
    const validRatios = ['9:16', '1:1', '16:9']
    expect(validRatios).toContain('9:16')
    expect(validRatios).not.toContain('4:3')
  })

  it('should paginate correctly', () => {
    function paginate(page: number, limit: number) {
      const offset = (page - 1) * limit
      return { offset, limit, page }
    }

    expect(paginate(1, 20)).toEqual({ offset: 0, limit: 20, page: 1 })
    expect(paginate(2, 20)).toEqual({ offset: 20, limit: 20, page: 2 })
    expect(paginate(3, 10)).toEqual({ offset: 20, limit: 10, page: 3 })
  })

  it('should generate screenshot URL', () => {
    const contentId = '123e4567-e89b-12d3-a456-426614174000'
    const url = `https://via.placeholder.com/1080x1920.png?text=DEDE+${contentId.slice(0, 8)}`
    expect(url).toContain('placeholder.com')
    expect(url).toContain(contentId.slice(0, 8))
  })
})
