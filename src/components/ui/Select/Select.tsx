import {
  useId,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/cn'

import { Field } from '../Field/Field'
import { inputStyles } from '../Input/inputStyles'
import { ChevronIcon, Listbox } from '../Listbox/Listbox'
import {
  edgeIndex,
  isPrintableKey,
  moveIndex,
  scrollOptionIntoView,
  useTypeahead,
  type SelectOption,
} from '../Listbox/listboxUtils'
import { Popover } from '../Popover/Popover'

const PAGE_STEP = 10

export interface SelectProps<T extends string = string> extends Omit<
  ComponentPropsWithRef<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children' | 'role'
> {
  options: readonly SelectOption<T>[]
  value: T | null
  onChange: (value: T) => void
  placeholder?: string
  name?: string
  required?: boolean
  locale?: string
}

export const Select = <T extends string = string>({
  options,
  value,
  onChange,
  placeholder = 'Select…',
  name,
  required,
  locale,
  id,
  className,
  disabled,
  onKeyDown,
  onClick,
  ref,
  ...props
}: SelectProps<T>) => {
  const generatedId = useId()
  const buttonId = id ?? generatedId
  const listboxId = `${buttonId}-listbox`
  const optionId = (index: number) => `${buttonId}-option-${String(index)}`

  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const typeahead = useTypeahead(options, locale)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const activate = (index: number) => {
    if (index < 0) return
    setActiveIndex(index)
    scrollOptionIntoView(optionId(index))
  }

  const openList = (index = selectedIndex >= 0 ? selectedIndex : edgeIndex(options, 'first')) => {
    setOpen(true)
    setActiveIndex(index)
    requestAnimationFrame(() => {
      scrollOptionIntoView(optionId(index))
    })
  }

  const closeList = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option && !option.disabled && option.value !== value) onChange(option.value)
    closeList()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    if (!open) {
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp':
        case 'Enter':
        case ' ':
          event.preventDefault()
          openList()
          return
        case 'Home':
          event.preventDefault()
          openList(edgeIndex(options, 'first'))
          return
        case 'End':
          event.preventDefault()
          openList(edgeIndex(options, 'last'))
          return
        default:
          if (isPrintableKey(event)) {
            event.preventDefault()
            const match = typeahead(event.key, selectedIndex)
            openList(match >= 0 ? match : undefined)
          }
          return
      }
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        activate(moveIndex(options, activeIndex, 1))
        return
      case 'ArrowUp':
        event.preventDefault()
        if (event.altKey) choose(activeIndex)
        else activate(moveIndex(options, activeIndex, -1))
        return
      case 'PageDown':
        event.preventDefault()
        activate(moveIndex(options, activeIndex, PAGE_STEP))
        return
      case 'PageUp':
        event.preventDefault()
        activate(moveIndex(options, activeIndex, -PAGE_STEP))
        return
      case 'Home':
        event.preventDefault()
        activate(edgeIndex(options, 'first'))
        return
      case 'End':
        event.preventDefault()
        activate(edgeIndex(options, 'last'))
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(activeIndex)
        return
      case 'Tab':
        choose(activeIndex)
        return
      case 'Escape':
        event.preventDefault()
        closeList()
        return
      default:
        if (isPrintableKey(event)) {
          event.preventDefault()
          activate(typeahead(event.key, activeIndex))
        }
    }
  }

  return (
    <>
      <button
        {...props}
        ref={(node) => {
          setAnchor(node)
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        id={buttonId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-required={required === true ? true : undefined}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (open) closeList()
          else openList()
        }}
        className={cn(
          inputStyles(
            'flex h-10 cursor-pointer items-center justify-between gap-2 text-left read-only:bg-surface',
          ),
          className,
        )}
      >
        <span className={cn('truncate', !selected && 'text-ink-muted')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronIcon className={cn('transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {name !== undefined && <input type="hidden" name={name} value={value ?? ''} />}
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) closeList()
        }}
        anchor={anchor}
        matchWidth
        returnFocus={false}
        popupOnSmallScreens
      >
        <Listbox
          id={listboxId}
          aria-labelledby={buttonId}
          options={options}
          optionId={optionId}
          selectedIndex={selectedIndex}
          activeIndex={activeIndex}
          onSelect={choose}
          onActivate={setActiveIndex}
        />
      </Popover>
    </>
  )
}

export interface SelectFieldProps<T extends string = string> extends SelectProps<T> {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  optional?: boolean
  optionalText?: string
  fieldClassName?: string
}

export const SelectField = <T extends string = string>({
  label,
  help,
  error,
  optional,
  optionalText,
  fieldClassName,
  id,
  required,
  ...selectProps
}: SelectFieldProps<T>) => (
  <Field
    label={label}
    help={help}
    error={error}
    optional={optional}
    optionalText={optionalText}
    required={required}
    id={id}
    className={fieldClassName}
  >
    {(control) => <Select {...selectProps} {...control} />}
  </Field>
)
