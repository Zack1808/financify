import { useRef } from 'react'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  description?: string
  disabled?: boolean
}

export const moveIndex = (options: readonly SelectOption[], from: number, step: number): number => {
  const direction = step < 0 ? -1 : 1
  let target = from
  let remaining = Math.abs(step)
  for (
    let index = from + direction;
    index >= 0 && index < options.length && remaining > 0;
    index += direction
  ) {
    if (options[index]?.disabled) continue
    target = index
    remaining -= 1
  }

  return target
}

export const edgeIndex = (options: readonly SelectOption[], edge: 'first' | 'last'): number => {
  const indexes = options.map((_, index) => index)
  if (edge === 'last') indexes.reverse()
  return indexes.find((index) => options[index]?.disabled !== true) ?? -1
}

const TYPEAHEAD_RESET_MS = 500
const ONE_REPEATED_LETTER = /^(.)\1*$/u

export const useTypeahead = (options: readonly SelectOption[], locale?: string) => {
  const buffer = useRef('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  return (key: string, fromIndex: number): number => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      buffer.current = ''
    }, TYPEAHEAD_RESET_MS)
    buffer.current += key.toLocaleLowerCase(locale)

    const cycling = ONE_REPEATED_LETTER.test(buffer.current)
    const search = cycling ? key.toLocaleLowerCase(locale) : buffer.current

    const start = cycling ? fromIndex + 1 : Math.max(fromIndex, 0)
    for (let offset = 0; offset < options.length; offset += 1) {
      const index = (start + offset) % options.length
      const option = options[index]
      if (
        option &&
        option.disabled !== true &&
        option.label.toLocaleLowerCase(locale).startsWith(search)
      ) {
        return index
      }
    }
    return -1
  }
}

export const isPrintableKey = (event: {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
}): boolean => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey

export const scrollOptionIntoView = (id: string) => {
  const element = document.getElementById(id)
  if (typeof element?.scrollIntoView === 'function') element.scrollIntoView({ block: 'nearest' })
}

export const optionIndexFromEvent = (target: EventTarget): number => {
  if (!(target instanceof Element)) return -1
  const row = target.closest<HTMLElement>('[role="option"]')
  return row?.dataset.index === undefined ? -1 : Number(row.dataset.index)
}

const fold = (text: string, locale?: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase(locale)

export const filterOptions = <T extends string>(
  options: readonly SelectOption<T>[],
  query: string,
  locale?: string,
): SelectOption<T>[] => {
  const needle = fold(query.trim(), locale)
  if (needle === '') return [...options]
  return options.filter(
    (option) =>
      fold(option.label, locale).includes(needle) ||
      (option.description !== undefined && fold(option.description, locale).includes(needle)),
  )
}
