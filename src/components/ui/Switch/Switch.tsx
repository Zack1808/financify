import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { HelpText } from '../Field/Field'

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'onChange' | 'value' | 'children' | 'role' | 'type'
> {
  label: ReactNode
  help?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}

export const Switch = ({
  label,
  help,
  checked,
  onChange,
  id,
  className,
  disabled,
  onClick,
  'aria-describedby': describedByProps,
  ...props
}: SwitchProps) => {
  const generatedId = useId()
  const switchId = id ?? generatedId
  const helpId = `${switchId}-help`

  const hasHelp = help !== undefined && help !== null && help !== ''

  const describedBy = [describedByProps, hasHelp && helpId].filter(Boolean).join(' ')

  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="flex flex-col gap-0.5">
        <label
          htmlFor={switchId}
          className={cn(
            'cursor-pointer text-sm font-medium text-ink',
            disabled && 'cursor-not-allowed text-ink-muted',
          )}
        >
          {label}
        </label>
        {hasHelp && <HelpText id={helpId}>{help}</HelpText>}
      </div>
      <button
        {...props}
        type="button"
        role="switch"
        id={switchId}
        aria-checked={checked}
        aria-describedby={describedBy || undefined}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) onChange(!checked)
        }}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150',
          checked ? 'border-primary bg-primary' : 'border-control bg-surface-sunken',
          'focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'block size-4 rounded-full shadow-overlay transition-transform duration-150',
            checked ? 'translate-x-6 bg-on-primary' : 'translate-x-1 bg-control',
          )}
        />
      </button>
    </div>
  )
}
