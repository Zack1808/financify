import { expect, expectNoA11yViolations, test } from './fixtures'

test.describe('home page', () => {
  test('loads with the app name as its title and heading', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle('Financify')
    await expect(page.getByRole('heading', { level: 1, name: 'Financify' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('has no accessibility violations', async ({ page }) => {
    await page.goto('/')
    await expectNoA11yViolations(page)
  })

  test('the shared check fails a page with violations', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      const image = document.createElement('img')
      image.src = 'missing.png'
      document.querySelector('main')?.append(image)
    })

    await expect(expectNoA11yViolations(page)).rejects.toThrow(/image-alt/)
    await expectNoA11yViolations(page, { exclude: ['img'] })
  })
})
