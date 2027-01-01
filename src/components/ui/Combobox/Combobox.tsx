import {
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { useAnnounce } from '../../a11y/announcerContext'
import { Field } from '../Field/Field'
import { inputStyles } from '../Input/inputStyles'
import { ChevronIcon, Listbox } from '../Listbox/Listbox'
import {
  edgeIndex,
  filterOptions,
  moveIndex,
  scrollOptionIntoView,
  type SelectOption,
} from '../Listbox/listboxUtils'
import { Popover } from '../Popover/Popover'

const PAGE_STEP = 10

export interface ComboboxProps<T extends string = string> extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children' | 'role'
> {
  options: readonly SelectOption<T>[]
  value: T | null
  onChange: (value: T) => void
  locale?: string
  emptyText?: string
  resultsText?: (count: number) => string
  toggleLabel?: string
}

export const Combobox = <T extends string = string>({
  options,
  value,
  onChange,
  locale,
  emptyText = 'No matches',
  resultsText = (count) => (count === 1 ? '1 result' : `${String(count)} results`),
  toggleLabel = 'Show options',
  id,
  className,
  disabled,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: ComboboxProps<T>) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const listboxId = `${inputId}-listbox`
  const optionId = (index: number) => `${inputId}-option-${String(index)}`
  const announce = useAnnounce()

  const selected = options.find((option) => option.value === value)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(-1)

  const text = query ?? selected?.label ?? ''
  const shown = useMemo(() => filterOptions(options, query ?? '', locale), [options, query, locale])
  const selectedIndex = shown.findIndex((option) => option.value === value)

  const activate = (index: number) => {
    if (index < 0) return
    setActiveIndex(index)
    scrollOptionIntoView(optionId(index))
  }

  const openList = () => {
    setOpen(true)
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : edgeIndex(shown, 'first'))
  }

  const closeList = () => {
    setOpen(false)
    setActiveIndex(-1)
    setQuery(null)
  }

  const choose = (index: number) => {
    const option = shown[index]
    if (option && option.disabled !== true && option.value !== value) onChange(option.value)
    closeList()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    const matches = filterOptions(options, next, locale)
    setQuery(next)
    setOpen(true)
    setActiveIndex(edgeIndex(matches, 'first'))
    announce(matches.length === 0 ? emptyText : resultsText(matches.length))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!open) openList()
        else activate(moveIndex(shown, activeIndex, 1))
        return
      case 'ArrowUp':
        event.preventDefault()
        if (!open) openList()
        else activate(moveIndex(shown, activeIndex, -1))
        return
      case 'PageDown':
        if (!open) return
        event.preventDefault()
        activate(moveIndex(shown, activeIndex, PAGE_STEP))
        return
      case 'PageUp':
        if (!open) return
        event.preventDefault()
        activate(moveIndex(shown, activeIndex, -PAGE_STEP))
        return
      case 'Enter':
        if (!open) return
        event.preventDefault()
        if (activeIndex >= 0) choose(activeIndex)
        return
      case 'Escape':
        if (!open && query === null) return
        event.preventDefault()
        closeList()
        return
    }
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (!(event.relatedTarget instanceof Node && anchor?.contains(event.relatedTarget))) {
      closeList()
    }
    onBlur?.(event)
  }

  return (
    <div ref={setAnchor} className={cn('relative', className)}>
      <input
        {...props}
        ref={ref}
        id={inputId}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        disabled={disabled}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onClick={() => {
          if (!open) openList()
        }}
        className={inputStyles('h-10 pr-10')}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={toggleLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        disabled={disabled}
        onMouseDown={(event) => {
          event.preventDefault()
        }}
        onClick={() => {
          if (open) {
            closeList()
          } else {
            document.getElementById(inputId)?.focus()
            openList()
          }
        }}
        className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center disabled:cursor-not-allowed"
      >
        <ChevronIcon className={cn('transition-transform duration-150', open && 'rotate-180')} />
      </button>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) closeList()
        }}
        anchor={anchor}
        matchWidth
        returnFocus={false}
      >
        <Listbox
          id={listboxId}
          aria-labelledby={inputId}
          options={shown}
          optionId={optionId}
          selectedIndex={selectedIndex}
          activeIndex={activeIndex}
          onSelect={choose}
          onActivate={setActiveIndex}
          emptyText={emptyText}
        />
      </Popover>
    </div>
  )
}

export interface ComboboxFieldProps<T extends string = string> extends ComboboxProps<T> {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  optional?: boolean
  optionalText?: string
  fieldClassName?: string
}

export const ComboboxField = <T extends string = string>({
  label,
  help,
  error,
  optional,
  optionalText,
  fieldClassName,
  id,
  required,
  ...comboboxProps
}: ComboboxFieldProps<T>) => (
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
    {(control) => <Combobox {...comboboxProps} {...control} />}
  </Field>
)
