import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('cinematic V5 stays usable from narrow phones to wide desktops', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-design-version', 'immersive-3d')
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    const hero = page.getByRole('heading', { level: 1 })
    await expect(hero).toBeVisible()
    const poster = page.locator('#home picture img')
    await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(width <= 700 ? 'thali-mobile-' : 'thali-cover-')
    const box = await hero.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(width)
  }
})

test('reduced motion loads the responsive photograph and avoids the 3D bundle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const requests: string[] = []
  page.on('request', request => { if (/\/(three-core|three-renderer)-/.test(request.url())) requests.push(request.url()) })
  await page.goto('/')
  const photo = page.locator('main[data-design-version] .cover-photograph')
  expect(await photo.evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.naturalWidth })).toBeGreaterThan(0)
  await page.locator('#experience').scrollIntoViewIfNeeded()
  expect(requests).toEqual([])
  await expect(page.locator('.immersive-world canvas')).toHaveCount(0)
})

test('failed images retain a useful accessible fallback', async ({ page }) => {
  // Intercept before the first navigation, including the responsive preloads.
  // WebKit can reuse a decoded picture from memory on a same-document reload.
  await page.route('**/images/**', route => route.abort())
  await page.goto('/')
  const fallback = page.locator('main[data-design-version] #home').getByRole('img', { name: /Illustrative vegetarian thali/ })
  await expect(fallback).toContainText('Image unavailable')
})

test('scroll story completes its reveal and reduced motion shows readable text immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const word = page.locator('.story-line').first().locator('span').first()
  await expect(word).toHaveCSS('opacity', '1')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await expect(word).toHaveCSS('opacity', '0.7')
  await page.locator('.story-tagline').scrollIntoViewIfNeeded()
  await expect(word).toHaveCSS('opacity', '1')
})

test('no WebGL keeps the photo and controls usable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name: string, ...args: unknown[]) {
      if (name.startsWith('webgl')) return null;
      return Reflect.apply(getContext, this, [name, ...args]);
    } as typeof getContext;
  })
  await page.goto('/')
  await expect(page.locator('#home .cover-photograph')).toBeVisible()
  await page.locator('#menu [data-dish-id="paneer-curry"]').click()
  await page.getByRole('button', { name: 'View dish details' }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Paneer curry' })).toBeVisible()
  await expect(page.locator('[data-immersive-ready="true"]')).toHaveCount(0)
})

test('homepage and sample dish dialog pass axe WCAG A and AA rules', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect((await scan()).violations).toEqual([])
  await page.locator('#menu [data-dish-id="idli-sambar"]').click()
  await page.getByRole('button', { name: 'View dish details' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect((await scan()).violations).toEqual([])
})

test('mobile navigation supports Escape and all detail controls remain keyboard-accessible', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 851 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
  const card = page.getByRole('button', { name: 'View dish details' })
  await card.scrollIntoViewIfNeeded()
  await card.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Back to the table' }).press('Shift+Tab')
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(card).toBeFocused()
})

test('the mobile hero exposes its primary action in the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 660 })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'View Menu' })).toBeInViewport({ ratio: 1 })
})

test('the printed menu and visit details work with JavaScript disabled', async ({ browser, baseURL }) => {
  test.skip(!process.env.PLAYWRIGHT_PRODUCTION, 'The static cover is emitted at build time.')
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('An Extraordinary Taste of Tradition.')
    await page.getByRole('link', { name: 'View Menu' }).click()
    await expect(page.getByRole('heading', { name: 'Sample vegetarian menu' })).toBeInViewport()
    await expect(page.getByRole('listitem').filter({ hasText: 'Masala dosa' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Order on Zomato/i })).toHaveAttribute('href', /ulhasnagar-thane\/order$/)
    await expect(page.getByRole('link', { name: /Call \+91/ })).toHaveAttribute('href', 'tel:+919175216504')
    await expect(page.getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', /google\.com\/maps\/dir/)
  } finally {
    await context.close()
  }
})

test('a reduced-motion visitor can consult the dining notes without a renderer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.immersive-world')).toHaveAttribute('data-quality', 'fallback')
  await expect(page.getByRole('button', { name: 'Explore thali photographic depth' })).toHaveCount(0)
  const question = page.getByText('What cuisines are listed?', { exact: true })
  await question.press('Enter')
  await expect(page.getByRole('link', { name: 'View the listed menu' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})
