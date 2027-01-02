import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'

import { ButtonSpinner } from '../Button/Button'
import { iconButtonStyles, type ButtonSize, type ButtonVariant } from '../Button/buttonStyles'

export interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  label: string
  icon: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
}

export const IconButton = ({
  label,
  icon,
  variant,
  size,
  loading = false,
  className,
  type = 'button',
  onClick,
  ...props
}: IconButtonProps) => {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={props.title ?? label}
      className={iconButtonStyles({ variant, size, className })}
      aria-busy={loading || undefined}
      aria-disabled={loading ? true : props['aria-disabled']}
      onClick={handleClick}
    >
      {loading ? (
        <ButtonSpinner />
      ) : (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      )}
    </button>
  )
}
