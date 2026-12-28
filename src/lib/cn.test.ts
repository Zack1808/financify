import { describe, it, expect } from 'vitest'

import { cn } from './cn'

describe('cn', () => {
  it('joins classes and skips falsy values', () => {
    expect(cn('a', false, null, undefined, 'b', { c: true, d: false })).toBe('a b c')
  })

  it('lets a later class win over an earlier one', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6')
  })

  it('knows the project colours apart from font sizes', () => {
    expect(cn('text-sm text-ink', 'text-primary')).toBe('text-sm text-primary')
    expect(cn('bg-surface', 'bg-primary-soft')).toBe('bg-primary-soft')
  })
})
