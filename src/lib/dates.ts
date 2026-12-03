export type ISODate = string
export type Month = string

const pad = (n: number) => String(n).padStart(2, '0')

export const todayISO = (now = new Date()): ISODate => {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const monthOf = (date: ISODate): Month => {
  return date.slice(0, 7)
}

export const currentMonth = (now = new Date()): Month => {
  return monthOf(todayISO(now))
}

export const shiftMonth = (month: Month, delta: number): Month => {
  const [y, m] = month.split('-').map(Number)
  const index = y * 12 + (m - 1) + delta
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`
}

export const monthRange = (month: Month): { from: ISODate; to: ISODate } => {
  return { from: `${month}-01`, to: `${shiftMonth(month, 1)}-01` }
}

export const formatMonth = (month: Month, locale: string): string => {
  const [y, m] = month.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, 1))
}

export const formatDay = (date: ISODate, locale: string): string => {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, d))
}
