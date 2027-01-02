import type { FieldError } from 'react-hook-form'

export const errorMessage = (error: FieldError | undefined): string | undefined => {
  if (!error) return undefined
  if (error.message) return error.message
  const nested = Object.values(error as unknown as Record<string, unknown>).find(
    (value): value is FieldError =>
      typeof value === 'object' && value !== null && 'message' in value,
  )
  return nested?.message
}
