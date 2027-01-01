import type { ComponentPropsWithRef } from 'react'

import { cn } from '@/lib/cn'

import { inputStyles } from './inputStyles'

export const Input = ({ className, type = 'text', ...props }: ComponentPropsWithRef<'input'>) => (
  <input {...props} type={type} className={cn(inputStyles('h-10'), className)} />
)

export const Textarea = ({ className, rows = 3, ...props }: ComponentPropsWithRef<'textarea'>) => (
  <textarea {...props} rows={rows} className={cn(inputStyles('min-h-20 py-2'), className)} />
)
