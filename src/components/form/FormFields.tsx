import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type UseControllerProps,
} from 'react-hook-form'

import {
  Checkbox,
  ComboboxField,
  DateField,
  DateRangePicker,
  MoneyField,
  RadioGroup,
  SelectField,
  Switch,
  TextAreaField,
  TextField,
  type CheckboxProps,
  type ComboboxFieldProps,
  type DateFieldProps,
  type DateRangePickerProps,
  type MoneyFieldProps,
  type PartialDateRange,
  type RadioGroupProps,
  type SelectFieldProps,
  type SwitchProps,
  type TextAreaFieldProps,
  type TextFieldProps,
} from '@/components/ui'

import { errorMessage } from './errorMessage'

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>
  name: TName
  rules?: UseControllerProps<TFieldValues, TName>['rules']
}

type Controlled = 'value' | 'onChange' | 'onBlur' | 'name' | 'error' | 'ref' | 'checked'

export const FormTextField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<TextFieldProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <TextField
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? ''}
      onChange={(event) => {
        onChange(event.target.value)
      }}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormTextAreaField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<TextAreaFieldProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <TextAreaField
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? ''}
      onChange={(event) => {
        onChange(event.target.value)
      }}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormMoneyField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<MoneyFieldProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <MoneyField
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? null}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormCheckbox = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<CheckboxProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <Checkbox
      {...props}
      ref={ref}
      name={fieldName}
      checked={value === true}
      onChange={(event) => {
        onChange(event.target.checked)
      }}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormSwitch = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<SwitchProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
  } = useController({ control, name, rules })
  return (
    <Switch
      {...props}
      ref={ref}
      name={fieldName}
      checked={value === true}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
    />
  )
}

export const FormRadioGroup = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  T extends string = string,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<RadioGroupProps<T>, Controlled>) => {
  const {
    field: { name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <RadioGroup<T>
      {...props}
      name={fieldName}
      value={value ?? null}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormSelect = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  T extends string = string,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<SelectFieldProps<T>, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <SelectField<T>
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? null}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormCombobox = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  T extends string = string,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<ComboboxFieldProps<T>, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <ComboboxField<T>
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? null}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormDateField = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<DateFieldProps, Controlled>) => {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  return (
    <DateField
      {...props}
      ref={ref}
      name={fieldName}
      value={value ?? null}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}

export const FormDateRangePicker = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  rules,
  ...props
}: FormFieldProps<TFieldValues, TName> & Omit<DateRangePickerProps, Controlled>) => {
  const {
    field: { value, onChange, disabled },
    fieldState: { error },
  } = useController({ control, name, rules })
  const range = (value as PartialDateRange | null | undefined) ?? { start: null, end: null }
  return (
    <DateRangePicker
      {...props}
      value={range}
      onChange={onChange}
      disabled={disabled ?? props.disabled}
      error={errorMessage(error)}
    />
  )
}
