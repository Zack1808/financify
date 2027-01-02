import type { ComponentPropsWithRef, ReactNode } from 'react'

import { Field } from '../Field/Field'
import { Input, Textarea } from '../Input/Input'

interface TextFieldOwnProps {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  optional?: boolean
  optionalText?: string
  className?: string
  inputClassName?: string
}

export type TextFieldProps = TextFieldOwnProps &
  Omit<ComponentPropsWithRef<'input'>, 'className' | 'children'>

export type TextAreaFieldProps = TextFieldOwnProps &
  Omit<ComponentPropsWithRef<'textarea'>, 'className' | 'children'>

export const TextField = ({
  label,
  help,
  error,
  optional,
  optionalText,
  className,
  inputClassName,
  id,
  required,
  ...inputProps
}: TextFieldProps) => (
  <Field
    label={label}
    help={help}
    error={error}
    optional={optional}
    optionalText={optionalText}
    required={required}
    id={id}
    className={className}
  >
    {(control) => <Input {...inputProps} {...control} className={inputClassName} />}
  </Field>
)

export const TextAreaField = ({
  label,
  help,
  error,
  optional,
  optionalText,
  className,
  inputClassName,
  id,
  required,
  ...textareaProps
}: TextAreaFieldProps) => (
  <Field
    label={label}
    help={help}
    error={error}
    optional={optional}
    optionalText={optionalText}
    required={required}
    id={id}
    className={className}
  >
    {(control) => <Textarea {...textareaProps} {...control} className={inputClassName} />}
  </Field>
)
