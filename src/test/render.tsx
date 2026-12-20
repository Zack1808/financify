import { render as rtlRender, type RenderOptions, type RenderResult } from '@testing-library/react'
import { userEvent, type UserEvent } from '@testing-library/user-event'
import { StrictMode, type ReactElement, type ReactNode } from 'react'

const AllProviders = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>

export type RenderWithProvidersResult = RenderResult & { user: UserEvent }

export const render = (
  ui: ReactElement,
  options: Omit<RenderOptions, 'wrapper'> = {},
): RenderWithProvidersResult => ({
  user: userEvent.setup(),
  ...rtlRender(ui, { wrapper: AllProviders, ...options }),
})

export { screen, waitFor, within } from '@testing-library/react'
