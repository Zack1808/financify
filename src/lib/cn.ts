import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'ink',
        'ink-muted',
        'on-primary',
        'on-danger',
        'canvas',
        'surface',
        'surface-sunken',
        'line',
        'line-strong',
        'control',
        'primary',
        'primary-hover',
        'primary-soft',
        'success',
        'success-soft',
        'warning',
        'warning-soft',
        'danger',
        'danger-hover',
        'danger-soft',
        'focus',
        'selected',
        'track',
        'meter',
        'accent-inverse',
        'backdrop',
        'chart-1',
        'chart-2',
        'chart-3',
        'chart-4',
      ],
      radius: ['xs'],
      shadow: ['overlay'],
    },
  },
})

export const cn = (...classes: ClassValue[]): string => twMerge(clsx(classes))
