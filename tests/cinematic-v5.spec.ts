import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('cinematic V5 stays usable from narrow phones to wide desktops', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-design-version', 'cinematic-v5')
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

test('3D JavaScript is absent from initial loading and WebP imagery resolves', async ({ page }) => {
  const threeRequests: string[] = []
  page.on('request', request => { if (/\/(three-core|three-renderer|ThreeCanvas)-/.test(request.url())) threeRequests.push(request.url()) })
  await page.goto('/')
  const hero = page.getByRole('img', { name: /Illustrative vegetarian thali/ })
  await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
  expect(await hero.evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(/\.webp$/)
  await page.getByRole('heading', { name: /A seat at the table/ }).scrollIntoViewIfNeeded()
  expect(threeRequests).toEqual([])
  await expect(page.locator('.scene-host canvas')).toHaveCount(0)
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
  await page.getByRole('button', { name: 'Explore in 3D' }).click()
  await expect(page.getByRole('status')).toContainText('3D is unavailable')
  await expect(page.locator('.scene-host canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'Paneer', exact: true }).click()
  const table = page.getByRole('region', { name: 'A seat at the table.' })
  await expect(table.getByRole('img', { name: 'Illustrative photo of paneer curry' })).toBeVisible()
})

test('homepage and sample dish dialog pass axe WCAG A and AA rules', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect((await scan()).violations).toEqual([])
  await page.getByRole('button', { name: /Idli & sambar/i }).click()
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
  const card = page.getByRole('button', { name: /Idli & sambar/i })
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
  await expect(page.getByRole('link', { name: 'Explore Menu' })).toBeInViewport({ ratio: 1 })
})

test('the printed menu and visit details work with JavaScript disabled', async ({ browser, baseURL }) => {
  test.skip(!process.env.PLAYWRIGHT_PRODUCTION, 'The static cover is emitted at build time.')
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/The art of\s*Indian dining\./)
    await page.getByRole('link', { name: 'Explore Menu' }).click()
    await expect(page.getByRole('heading', { name: 'Sample vegetarian menu' })).toBeInViewport()
    await expect(page.getByRole('listitem').filter({ hasText: 'Masala dosa' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Order on Zomato/i })).toHaveAttribute('href', /ulhasnagar-thane\/order$/)
    await expect(page.getByRole('link', { name: /Call \+91/ })).toHaveAttribute('href', 'tel:+912512527778')
    await expect(page.getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', /google\.com\/maps\/dir/)
  } finally {
    await context.close()
  }
})

test('a reduced-motion visitor can consult the dining notes without a renderer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#home')).toHaveAttribute('data-quality', 'fallback')
  await expect(page.getByRole('button', { name: 'Explore thali photographic depth' })).toHaveCount(0)
  const question = page.getByText('What cuisines are listed?', { exact: true })
  await question.press('Enter')
  await expect(page.getByRole('link', { name: 'View the listed menu' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('photographic relief handles context loss and can reopen cleanly', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile || browserName !== 'chromium', 'High-quality desktop relief is covered with software WebGL.')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Explore thali photographic depth' })
  const photograph = page.getByRole('img', { name: /Illustrative vegetarian thali/ })
  await expect.poll(() => photograph.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
  const plateBrightness = async () => {
    const shot = await page.locator('.cover-plate').screenshot()
    return page.evaluate(async src => {
      const image = new Image()
      image.src = src
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0, 1, 1)
      return context.getImageData(0, 0, 1, 1).data[0]
    }, 'data:image/png;base64,' + shot.toString('base64'))
  }
  const posterBrightness = await plateBrightness()
  await toggle.click()
  const relief = page.locator('.cover-relief canvas')
  await expect(page.getByText('Photographic relief active.', { exact: true })).toBeAttached()
  expect(await plateBrightness()).toBeGreaterThan(posterBrightness * .65)
  await relief.dispatchEvent('webglcontextlost')
  await expect(relief).toHaveCount(0)
  await expect(photograph).toBeVisible()
  await toggle.click()
  await expect(page.getByText('Photographic relief active.', { exact: true })).toBeAttached()
  await page.getByRole('button', { name: 'Return to thali photograph' }).click()
  await expect(relief).toHaveCount(0)
})
