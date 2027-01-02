import {
  lastMonth,
  monthRange,
  previousMonth,
  yearRange,
  type DateRange,
  type IsoDate,
} from '@/lib/dates'

export interface PartialDateRange {
  start: IsoDate | null
  end: IsoDate | null
}

export interface DateRangePreset {
  label: string
  range: (today: IsoDate) => DateRange
}

export const defaultDateRangePresets: readonly DateRangePreset[] = [
  { label: 'This month', range: monthRange },
  { label: 'Last month', range: previousMonth },
  { label: 'Last 3 months', range: (today) => lastMonth(today, 3) },
  { label: 'This year', range: yearRange },
]
