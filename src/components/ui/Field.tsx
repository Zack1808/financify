import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  'aria-required'?: true
  required?: boolean
}

export interface FieldProps {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  required?: boolean
  optional?: boolean
  optionalText?: string
  id?: string
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

interface LabelProps {
  htmlFor: string
  id?: string
  children: ReactNode
  className?: string
}

export const Label = ({ htmlFor, id, children, className }: LabelProps) => (
  <label htmlFor={htmlFor} id={id} className={cn('text-sm font-medium text-ink', className)}>
    {children}
  </label>
)

export const HelpText = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="text-sm text-ink-muted">
    {children}
  </p>
)

const ErrorIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="mt-0.5 size-4 shrink-0"
    fill="currentColor"
  >
    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v4.75h-1.5V4.5Zm.75 7.75a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
  </svg>
)

export const FieldError = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="flex gap-1.5 text-sm text-danger">
    <ErrorIcon />
    <span>{children}</span>
  </p>
)

export const Field = ({
  label,
  help,
  error,
  required = false,
  optional = false,
  optionalText = 'optional',
  id,
  className,
  children,
}: FieldProps) => {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const helpId = `${controlId}-help`
  const errorId = `${controlId}-error`
  const hasHelp = help !== undefined && help !== null && help !== ''
  const hasError = error !== undefined && error !== null && error !== '' && error !== false
  const describedBy = [hasHelp && helpId, hasError && errorId].filter(Boolean).join(' ')

  const control: FieldControlProps = {
    id: controlId,
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(hasError ? { 'aria-invalid': true as const } : {}),
    ...(required ? { required: true, 'aria-required': true as const } : {}),
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={controlId}>
        {label}
        {optional && (
          <>
            {' '}
            <span className="font-normal text-ink-muted">({optionalText})</span>
          </>
        )}
      </Label>
      {hasHelp && <HelpText id={helpId}>{help}</HelpText>}
      {children(control)}
      {hasError && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
