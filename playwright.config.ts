import { defineConfig, devices } from '@playwright/test'

const port = 4173

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL
const baseURL = externalBaseUrl ?? `http://localhost:${String(port)}`

const isCi = Boolean(process.env.CI)

// https://playwright.dev/docs/test-configuration
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 2 : 0,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // End-to-end tests run against the production build, served by vite preview.
  ...(externalBaseUrl
    ? {}
    : {
        webServer: {
          command: `npm run build && npm run preview -- --port ${String(port)} --strictPort`,
          url: baseURL,
          reuseExistingServer: !isCi,
          timeout: 120_000,
        },
      }),
})
