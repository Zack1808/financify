import { expect, test } from './fixtures'

test.describe('base styles', () => {
  test('loads the self-hosted Inter font, Croatian and German letters includes', async ({
    page,
  }) => {
    const fontRequests: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fontRequests.push(request.url())
    })

    await page.goto('/')
    const loaded = await page.evaluate(async () => {
      const faces = await document.fonts.load('16px "Inter Variable"', 'Štednja čćđšž äöüß')
      return faces.length
    })

    expect(loaded).toBe(2)
    expect(fontRequests.length).toBeGreaterThan(0)
    for (const url of fontRequests) {
      expect(new URL(url).origin).toBe(new URL(page.url()).origin)
    }
  })

  test('uses the light theme by default', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')

    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(248, 250, 252)')
    await expect(page.locator('html')).toHaveCSS('color', 'rgb(15, 23, 42)')
  })

  test('follows a dark system theme, and data-theme overrides it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(11, 18, 32)')

    await page.evaluate(() => {
      document.documentElement.dataset.theme = 'light'
    })

    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(248, 250, 252)')
  })

  test('finishes transitions at once when reduced motion is on', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    const duration = await page.evaluate(() => {
      const element = document.createElement('div')
      element.style.transition = 'opacity 300ms'
      document.body.append(element)
      return getComputedStyle(element).transitionDuration
    })

    expect(duration).toBe('1e-05s')
  })
})
