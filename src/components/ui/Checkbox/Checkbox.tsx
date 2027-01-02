import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
  type Ref,
} from 'react'

import { cn } from '@/lib/cn'
import { FieldError, HelpText } from '../Field/Field'

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  indeterminate?: boolean
}

const CheckIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-on-primary peer-checked:block peer-indeterminate:hidden"
  >
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
)

const DashIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-on-primary peer-indeterminate:block"
  >
    <path d="M4 8h8" />
  </svg>
)

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

export const Checkbox = ({
  label,
  help,
  error,
  indeterminate = false,
  id,
  className,
  disabled,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: CheckboxProps) => {
  const generateId = useId()
  const inputId = id ?? generateId

  const helpId = `${inputId}-help`
  const errorId = `${inputId}-error`

  const inputRef = useRef<HTMLInputElement>(null)

  const hasHelp = help !== undefined && help !== null && help !== ''
  const hasError = error !== undefined && error !== null && error !== '' && error !== false
  const describedBy = [describedByProp, hasHelp && helpId, hasError && errorId]
    .filter(Boolean)
    .join(' ')

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-start gap-3">
        <span className="relative mt-0.5 flex size-5 shrink-0">
          <input
            {...props}
            ref={(node) => {
              inputRef.current = node
              assignRef(ref, node)
            }}
            id={inputId}
            type="checkbox"
            disabled={disabled}
            aria-describedby={describedBy || undefined}
            aria-invalid={hasError || undefined}
            className={cn(
              'peer size-5 cursor-pointer appearance-none rounded-xs border border-control bg-surface transition-colors duration-150',
              'checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary',
              'focus-visible:focus-ring',
              'aria-invalid:border-danger',
              'disabled:cursor-not-allowed disabled:opacity-50',
            )}
          />
          <CheckIcon />
          <DashIcon />
        </span>
        <label
          htmlFor={inputId}
          className={cn(
            'cursor-pointer text-sm text-ink',
            disabled && 'cursor-not-allowed text-ink-muted',
          )}
        >
          {label}
        </label>
        {hasHelp && (
          <div className="pl-8">
            <HelpText id={helpId}>{help}</HelpText>
          </div>
        )}
        {hasError && (
          <div className="pl-8">
            <FieldError id={errorId}>{error}</FieldError>
          </div>
        )}
      </div>
    </div>
  )
}
