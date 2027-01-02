import { render as rtlRender, type RenderOptions, type RenderResult } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { userEvent, type UserEvent } from '@testing-library/user-event'
import { StrictMode, type ReactElement, type ReactNode } from 'react'
import { LiveAnnouncerProvider } from '@/components/a11y/LiveAnnouncer'

const createAllProviders = (queryClient: QueryClient) => {
  const AllProviders = ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <LiveAnnouncerProvider>{children}</LiveAnnouncerProvider>
      </QueryClientProvider>
    </StrictMode>
  )
  return AllProviders
}

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  })

export type RenderWithProvidersResult = RenderResult & { user: UserEvent; queryClient: QueryClient }

export const render = (
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    ...options
  }: Omit<RenderOptions, 'wrapper'> & { queryClient?: QueryClient } = {},
): RenderWithProvidersResult => ({
  user: userEvent.setup(),
  queryClient,
  ...rtlRender(ui, { wrapper: createAllProviders(queryClient), ...options }),
})

export { screen, waitFor, within } from '@testing-library/react'
