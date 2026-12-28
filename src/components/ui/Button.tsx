import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'

import { buttonStyles, type ButtonSize, type ButtonVariant } from './buttonStyles'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  iconStart?: ReactNode
  iconEnd?: ReactNode
}

export const ButtonSpinner = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-4 animate-spin motion-reduce:animate-none"
    fill="none"
  >
    <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
    <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" />
  </svg>
)

export const Button = ({
  variant,
  size,
  loading = false,
  fullWidth,
  iconStart,
  iconEnd,
  className,
  type = 'button',
  onClick,
  children,
  ...props
}: ButtonProps) => {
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
      className={buttonStyles({ variant, size, fullWidth, className })}
      aria-busy={loading || undefined}
      aria-disabled={loading ? true : props['aria-disabled']}
      onClick={handleClick}
    >
      {loading ? <ButtonSpinner /> : iconStart}
      {children}
      {iconEnd}
    </button>
  )
}
