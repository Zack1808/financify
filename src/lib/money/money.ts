export type MinorUnits = number

const assertMinor = (value: MinorUnits): MinorUnits => {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Money must be a whole number of minor units, got ${String(value)}`)
  }
  return value
}

const numberFormats = new Map<string, Intl.NumberFormat>()

const numberFormat = (locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat => {
  const key = `${locale}|${JSON.stringify(options)}`
  let format = numberFormats.get(key)
  if (!format) {
    format = new Intl.NumberFormat(locale, options)
    numberFormats.set(key, format)
  }
  return format
}

export const currencyDecimals = (currency: string): number =>
  numberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2

export const addMinor = (...values: MinorUnits[]): MinorUnits =>
  assertMinor(values.reduce((sum, value) => sum + assertMinor(value), 0))

export const subtractMinor = (a: MinorUnits, b: MinorUnits): MinorUnits =>
  assertMinor(assertMinor(a) - assertMinor(b))

const roundHalfAwayFromZero = (value: number): number =>
  Math.sign(value) * Math.round(Math.abs(value))

export const multiplyMinor = (value: MinorUnits, factor: number): MinorUnits =>
  assertMinor(roundHalfAwayFromZero(assertMinor(value) * factor))

export const percentOfMinor = (value: MinorUnits, percent: number): MinorUnits =>
  multiplyMinor(value, percent / 100)

export const allocateMinor = (total: MinorUnits, ratios: readonly number[]): MinorUnits[] => {
  assertMinor(total)
  const ratioSum = ratios.reduce((sum, ratio) => sum + ratio, 0)
  if (ratios.length === 0 || ratioSum <= 0 || ratios.some((ratio) => ratio < 0)) {
    throw new RangeError(
      'allocateMinor needs at least one ratio, none negative, adding up to more than 0',
    )
  }
  const sign = total < 0 ? -1 : 1
  const absolute = Math.abs(total)
  const exact = ratios.map((ratio) => (absolute * ratio) / ratioSum)
  const parts = exact.map(Math.floor)
  let leftover = absolute - parts.reduce((sum, part) => sum + part, 0)
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (const { index } of byRemainder) {
    if (leftover === 0) break
    parts[index] = (parts[index] ?? 0) + 1
    leftover -= 1
  }
  return parts.map((part) => (part === 0 ? 0 : sign * part))
}

export const toMinor = (amount: number, currency: string): MinorUnits =>
  assertMinor(
    roundHalfAwayFromZero(Number((amount * 10 ** currencyDecimals(currency)).toPrecision(15))),
  )

export const fromMinor = (value: MinorUnits, currency: string): number =>
  assertMinor(value) / 10 ** currencyDecimals(currency)

export interface FormatMoneyOptions {
  signDisplay?: Intl.NumberFormatOptions['signDisplay']
  currencyDisplay?: Intl.NumberFormatOptions['currencyDisplay']
}

export const formatMoney = (
  value: MinorUnits,
  currency: string,
  locale: string,
  { signDisplay = 'auto', currencyDisplay = 'symbol' }: FormatMoneyOptions = {},
): string =>
  numberFormat(locale, { style: 'currency', currency, signDisplay, currencyDisplay }).format(
    fromMinor(value, currency),
  )

export const formatAmount = (value: MinorUnits, currency: string, locale: string): string => {
  const decimals = currencyDecimals(currency)
  return numberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(fromMinor(value, currency))
}

export const numberSeparators = (locale: string): { decimal: string; group: string } => {
  const parts = numberFormat(locale, {}).formatToParts(12345.6)
  return {
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
  }
}

export const currencySymbolPosition = (currency: string, locale: string): 'before' | 'after' => {
  const parts = numberFormat(locale, { style: 'currency', currency }).formatToParts(1)
  const currencyIndex = parts.findIndex((part) => part.type === 'currency')
  const numberIndex = parts.findIndex((part) => part.type === 'integer')
  return currencyIndex < numberIndex ? 'before' : 'after'
}

export const currencySymbol = (currency: string, locale: string): string =>
  numberFormat(locale, { style: 'currency', currency })
    .formatToParts(1)
    .find((part) => part.type === 'currency')?.value ?? currency

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const APOSTROPHES = /['\u2019\u02bc\u2018]/g

export const parseMoney = (input: string, currency: string, locale: string): MinorUnits | null => {
  const decimals = currencyDecimals(currency)
  const { decimal, group } = numberSeparators(locale)
  const symbol = currencySymbol(currency, locale)

  let text = input
    .replace(new RegExp(escapeRegExp(symbol), 'g'), '')
    .replace(new RegExp(escapeRegExp(currency), 'gi'), '')
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/^\u2212/, '-')

  if (/^['\u2019\u02bc\u2018]$/.test(group)) text = text.replace(APOSTROPHES, group)

  const negative = text.startsWith('-')
  if (negative) text = text.slice(1)
  if (text === '') return null

  let integerPart: string
  let fractionPart = ''
  const decimalIndex = text.lastIndexOf(decimal)
  if (decimalIndex >= 0) {
    integerPart = text.slice(0, decimalIndex)
    fractionPart = text.slice(decimalIndex + decimal.length)
  } else if (decimal === ',' && /^\d+\.\d{1,2}$|^\d+\.\d{4,}$/.test(text)) {
    ;[integerPart = '', fractionPart = ''] = text.split('.')
  } else {
    integerPart = text
  }

  const groupPattern = new RegExp(`^\\d{1,3}(${escapeRegExp(group)}\\d{3})+$`)
  if (groupPattern.test(integerPart)) integerPart = integerPart.split(group).join('')
  if (!/^\d+$/.test(integerPart) || !/^\d*$/.test(fractionPart)) return null
  if (fractionPart.length > decimals) return null

  const minor =
    Number(integerPart) * 10 ** decimals + Number(fractionPart.padEnd(decimals, '0') || '0')
  if (!Number.isSafeInteger(minor)) return null
  return negative ? -minor : minor
}
