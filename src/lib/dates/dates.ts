import {
  addMonths,
  endOfMonth,
  endOfYear,
  format,
  isValid,
  parse,
  startOfMonth,
  startOfYear,
  subMonths,
  type Day,
} from 'date-fns'

export type IsoDate = string

export interface DateRange {
  start: IsoDate
  end: IsoDate
}

export type WeekStart = Day

const ISO_FORMAT = 'yyyy-MM-dd'
const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const toIsoDate = (date: Date): IsoDate => format(date, ISO_FORMAT)

export const isIsoDate = (text: string): boolean =>
  ISO_PATTERN.test(text) && isValid(parse(text, ISO_FORMAT, new Date()))

export const fromIsoDate = (iso: IsoDate): Date => {
  if (!isIsoDate(iso)) throw new RangeError(`Not a  valid date: ${iso}`)
  return parse(iso, ISO_FORMAT, new Date())
}

export const todayIso = (now: Date = new Date()): IsoDate => toIsoDate(now)

export const monthRange = (iso: IsoDate): DateRange => {
  const date = fromIsoDate(iso)
  return { start: toIsoDate(startOfMonth(date)), end: toIsoDate(endOfMonth(date)) }
}

export const lastMonth = (iso: IsoDate, count: number): DateRange => {
  if (!Number.isInteger(count) || count < 1) throw new RangeError('count must be 1 or more')
  const date = fromIsoDate(iso)
  return {
    start: toIsoDate(startOfMonth(subMonths(date, count - 1))),
    end: toIsoDate(endOfMonth(date)),
  }
}

export const previousMonth = (iso: IsoDate): DateRange =>
  monthRange(toIsoDate(subMonths(fromIsoDate(iso), 1)))

export const yearRange = (iso: IsoDate): DateRange => {
  const date = fromIsoDate(iso)
  return { start: toIsoDate(startOfYear(date)), end: toIsoDate(endOfYear(date)) }
}

export const addMonthsIso = (iso: IsoDate, months: number): IsoDate =>
  toIsoDate(addMonths(fromIsoDate(iso), months))

export const isInRange = (iso: IsoDate, range: DateRange): boolean =>
  iso >= range.start && iso <= range.end

const SUNDAY_REGIONS = new Set([
  'AG',
  'AS',
  'BR',
  'BS',
  'BT',
  'BW',
  'BZ',
  'CA',
  'CN',
  'CO',
  'DM',
  'DO',
  'ET',
  'GT',
  'GU',
  'HK',
  'HN',
  'ID',
  'IL',
  'IN',
  'JM',
  'JP',
  'KE',
  'KH',
  'KR',
  'LA',
  'MH',
  'MM',
  'MO',
  'MT',
  'MX',
  'MZ',
  'NI',
  'NP',
  'PA',
  'PE',
  'PH',
  'PK',
  'PR',
  'PT',
  'PY',
  'SA',
  'SG',
  'SV',
  'TH',
  'TT',
  'TW',
  'UM',
  'US',
  'VE',
  'VI',
  'WS',
  'YE',
  'ZA',
  'ZW',
])

const SATURDAY_REGIONS = new Set([
  'AE',
  'AF',
  'BH',
  'DJ',
  'DZ',
  'EG',
  'IQ',
  'IR',
  'JO',
  'KW',
  'LY',
  'OM',
  'QA',
  'SD',
  'SY',
])

interface WeekInfo {
  firstDay: number
}

const browserWeekInfo = (locale: Intl.Locale): WeekInfo | undefined => {
  const withWeekInfo = locale as Intl.Locale & {
    getWeekInfo?: () => WeekInfo
    weekInfo?: WeekInfo
  }
  return withWeekInfo.getWeekInfo?.() ?? withWeekInfo.weekInfo
}

export const firstDayOfWeek = (locale: string): WeekStart => {
  const intlLocale = new Intl.Locale(locale)
  const info = browserWeekInfo(intlLocale)
  if (info) return (info.firstDay % 7) as WeekStart
  const region = intlLocale.maximize().region ?? ''
  if (SUNDAY_REGIONS.has(region)) return 0
  if (SATURDAY_REGIONS.has(region)) return 6
  return 1
}

export const weekdayNames = (
  locale: string,
  weekStartsOn: WeekStart,
  width: 'narrow' | 'short' | 'long' = 'short',
): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: width, timeZone: 'UTC' })
  return Array.from({ length: 7 }, (_, offset) =>
    formatter.format(new Date(Date.UTC(2023, 0, 1 + ((weekStartsOn + offset) % 7)))),
  )
}

const utcDate = (iso: IsoDate): Date => {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export const formatDate = (
  iso: IsoDate,
  locale: string,
  style: 'short' | 'medium' | 'long' | 'full' = 'long',
): string => {
  fromIsoDate(iso)
  return new Intl.DateTimeFormat(locale, { dateStyle: style, timeZone: 'UTC' }).format(utcDate(iso))
}

export const formatMonth = (iso: IsoDate, locale: string): string =>
  new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    utcDate(iso),
  )

export type DatePart = 'day' | 'month' | 'year'

export interface DateInputFormat {
  order: [DatePart, DatePart, DatePart]
  separator: string
}

export const dateInputFormat = (locale: string): DateInputFormat => {
  const parts = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2026, 0, 5)))

  const order = parts
    .map((part) => part.type)
    .filter((type): type is DatePart => type === 'day' || type === 'month' || type === 'year')
  const literal = parts.find((part) => part.type === 'literal')?.value.trim() ?? ''
  const separator = literal === '' ? '/' : (literal[0] ?? '/')
  return {
    order: order.length === 3 ? (order as DateInputFormat['order']) : ['day', 'month', 'year'],
    separator,
  }
}

export const formatDateInput = (iso: IsoDate, locale: string): string => {
  const [year = '', month = '', day = ''] = iso.split('-')
  const values: Record<DatePart, string> = { year, month, day }
  const { order, separator } = dateInputFormat(locale)
  return order.map((part) => values[part]).join(separator)
}

export const parseDateInput = (text: string, locale: string): IsoDate | null => {
  const trimmed = text.trim().replace(/\.$/, '')
  if (isIsoDate(trimmed)) return trimmed

  const pieces = trimmed.split(/[\s./-]+/).filter(Boolean)
  if (pieces.length !== 3 || pieces.some((piece) => !/^\d+$/.test(piece))) return null

  const values: Partial<Record<DatePart, number>> = {}
  dateInputFormat(locale).order.forEach((part, index) => {
    values[part] = Number(pieces[index])
  })

  const yearPiece = pieces[dateInputFormat(locale).order.indexOf('year')] ?? ''
  if (yearPiece.length !== 2 && yearPiece.length !== 4) return null

  const year = yearPiece.length === 2 ? 2000 + (values.year ?? 0) : (values.year ?? 0)
  const iso = `${String(year).padStart(4, '0')}-${String(values.month).padStart(2, '0')}-${String(values.day).padStart(2, '0')}`
  return isIsoDate(iso) ? iso : null
}

export const monthNames = (locale: string, width: 'short' | 'long' = 'long'): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { month: width, timeZone: 'UTC' })
  return Array.from({ length: 12 }, (_, month) =>
    formatter.format(new Date(Date.UTC(2026, month, 1))),
  )
}
