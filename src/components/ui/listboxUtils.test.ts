import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  edgeIndex,
  filterOptions,
  isPrintableKey,
  moveIndex,
  optionIndexFromEvent,
  scrollOptionIntoView,
  useTypeahead,
  type SelectOption,
} from './listboxUtils'

const options: SelectOption[] = [
  { value: 'a', label: 'Apple', disabled: true },
  { value: 'b', label: 'Banana' },
  { value: 'c', label: 'Cherry', disabled: true },
  { value: 'd', label: 'Date' },
  { value: 'e', label: 'Elderberry' },
  { value: 'f', label: 'Fig', disabled: true },
]

describe('moveIndex', () => {
  it('steps over disabled options', () => {
    expect(moveIndex(options, 1, 1)).toBe(3)
    expect(moveIndex(options, 3, -1)).toBe(1)
  })

  it('stops at the last enabled option at either end', () => {
    expect(moveIndex(options, 4, 1)).toBe(4)
    expect(moveIndex(options, 1, -1)).toBe(1)
    expect(moveIndex(options, 1, 10)).toBe(4)
    expect(moveIndex(options, 4, -10)).toBe(1)
  })

  it('starts from nothing at the first enabled option', () => {
    expect(moveIndex(options, -1, 1)).toBe(1)
  })
})

describe('edgeIndex', () => {
  it('finds the first and last enabled options', () => {
    expect(edgeIndex(options, 'first')).toBe(1)
    expect(edgeIndex(options, 'last')).toBe(4)
  })

  it('is -1 when nothing can be chosen', () => {
    expect(edgeIndex([{ value: 'x', label: 'X', disabled: true }], 'first')).toBe(-1)
    expect(edgeIndex([], 'last')).toBe(-1)
  })
})

describe('useTypeahead', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const words: SelectOption[] = [
    { value: '1', label: 'Šparoge' },
    { value: '2', label: 'Salt' },
    { value: '3', label: 'Sugar' },
    { value: '4', label: 'Sun' },
  ]

  it('cycles through options starting with the same letter', () => {
    const { result } = renderHook(() => useTypeahead(words, 'hr'))
    expect(result.current('s', -1)).toBe(1)
    expect(result.current('s', 1)).toBe(2)
    expect(result.current('s', 2)).toBe(3)
    expect(result.current('s', 3)).toBe(1)
  })

  it('matches a typed word and reset after a pause', () => {
    const { result } = renderHook(() => useTypeahead(words, 'hr'))
    expect(result.current('s', -1)).toBe(1)
    expect(result.current('u', 1)).toBe(2)
    expect(result.current('n', 2)).toBe(3)

    vi.advanceTimersByTime(600)
    expect(result.current('š', 3)).toBe(0)
    vi.advanceTimersByTime(600)
    expect(result.current('x', 0)).toBe(-1)
  })
})

describe('isPrintableKey', () => {
  it('accepts single characters without modifiers', () => {
    const plain = { ctrlKey: false, metaKey: false, altKey: false }
    expect(isPrintableKey({ key: 'a', ...plain })).toBe(true)
    expect(isPrintableKey({ key: 'Enter', ...plain })).toBe(false)
    expect(isPrintableKey({ key: 'a', ...plain, ctrlKey: true })).toBe(false)
  })
})

describe('DOM helpers', () => {
  it('scrolls an option into view only where the browser supports it', () => {
    const element = document.createElement('div')
    element.id = 'row'
    document.body.append(element)
    expect(() => {
      scrollOptionIntoView('row')
    }).not.toThrow()

    const scroll = vi.fn()
    element.scrollIntoView = scroll
    scrollOptionIntoView('row')
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' })
    element.remove()
  })

  it('finds the option index under an event target', () => {
    const row = document.createElement('div')
    row.setAttribute('role', 'option')
    row.dataset.index = '3'
    const inner = document.createElement('span')
    row.append(inner)
    expect(optionIndexFromEvent(inner)).toBe(3)
    expect(optionIndexFromEvent(document.createElement('span'))).toBe(-1)
    expect(optionIndexFromEvent(window)).toBe(-1)
  })
})

describe('filterOptions', () => {
  const list: SelectOption[] = [
    { value: '1', label: 'Ćevapi', description: 'Grill' },
    { value: '2', label: 'Rent' },
  ]

  it('returns evey option for an empty blank query', () => {
    expect(filterOptions(list, '  ')).toHaveLength(2)
  })

  it('matches label or description, ignoring case and accents', () => {
    expect(filterOptions(list, 'cev').map((option) => option.value)).toEqual(['1'])
    expect(filterOptions(list, 'GRILL').map((option) => option.value)).toEqual(['1'])
    expect(filterOptions(list, 'ent', 'hr').map((option) => option.value)).toEqual(['2'])
    expect(filterOptions(list, 'zzz').map((option) => option.value)).toEqual([])
  })
})
