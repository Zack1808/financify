export type Cents = number

export const toCents = (amount: string | number): Cents => {
  const value = typeof amount === 'number' ? amount : Number(amount.replace(',', '.'))

  if (!Number.isFinite(value)) throw new Error(`Not a valid amount: ${amount}`)

  return Math.round(value * 100)
}

export const formatMoney = (cents: Cents, currency = 'EUR', locale = 'en'): string => {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}

export const splitByPercent = (total: Cents, percents: number[]): Cents[] => {
  const sum = percents.reduce((a, b) => a + b, 0)

  if (Math.abs(sum - 100) > 1e-9) throw new Error(`percentages must add up to 100, got ${sum}`)

  const parts = percents.map((p) => Math.floor((total * p) / 100))
  const leftOver = total - parts.reduce((a, b) => a + b, 0)
  const largest = percents.indexOf(Math.max(...percents))
  parts[largest] += leftOver

  return parts
}
