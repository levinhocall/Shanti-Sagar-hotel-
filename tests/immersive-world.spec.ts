import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

async function visitStage(page: Page, name: string) {
  const stage = page.locator(`[data-immersive="${name}"]`)
  await stage.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(stage).toHaveAttribute('data-immersive-ready', 'true', { timeout: 15000 })
  await expect(page.locator('.immersive-world')).toHaveAttribute('data-scene', name)
}

test('one automatically rendered canvas survives forward and reverse camera travel', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Chromium provides a deterministic SwiftShader WebGL implementation.')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const world = page.locator('.immersive-world')
  const canvas = world.locator('canvas')
  await visitStage(page, 'hero')
  await expect(canvas).toHaveCount(1)
  const original = await canvas.elementHandle()
  for (const section of ['plate', 'menu', 'dining', 'menu', 'plate', 'hero']) {
    await visitStage(page, section)
    expect(await canvas.evaluate((el, first) => el === first, original)).toBe(true)
    expect(Number(await world.getAttribute('data-triangles'))).toBeGreaterThan(0)
    expect(Number(await world.getAttribute('data-render-calls'))).toBeGreaterThan(0)
  }
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('losing and restoring the WebGL context preserves the poster and resumes rendering', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Explicit loss and restoration is exercised in desktop Chromium.')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await visitStage(page, 'hero')
  const world = page.locator('.immersive-world')
  const extension = await world.locator('canvas').evaluateHandle((canvas: HTMLCanvasElement) =>
    canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!)
  await extension.evaluate(api => api.loseContext())
  await expect(world).toHaveAttribute('data-state', 'lost')
  await expect(page.locator('[data-immersive="hero"]')).not.toHaveAttribute('data-immersive-ready', 'true')
  await expect(page.locator('#home .cover-photograph')).toBeVisible()
  await extension.evaluate(api => api.restoreContext())
  await visitStage(page, 'hero')
  await expect(world.locator('canvas')).toHaveCount(1)
  await extension.dispose()
})

test('desktop native scroll pulls back from the close-up and reverses the camera', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Desktop has the extended native-scroll camera track.')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const csp = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
    .match(/Content-Security-Policy: (.+)/)?.[1]
  expect(csp).toBeTruthy()
  const violations: string[] = []
  page.on('console', message => {
    if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) violations.push(message.text())
  })
  await page.route(/\/$/, async route => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), 'Content-Security-Policy': csp! } })
  })
  await page.goto('/')
  const world = page.locator('.immersive-world')
  const opening = page.locator('#arrival')
  await expect(opening).toHaveAttribute('data-animated','true')
  await expect(world.locator('canvas')).toHaveCount(0)
  const start = await page.locator('#home').evaluate(el => el.getBoundingClientRect().top + scrollY - 76)
  await page.evaluate(y => scrollTo({ top:y, behavior:'instant' }), start)
  await expect.poll(async () => Number(await world.getAttribute('data-hero-progress')), { timeout:15000 }).toBeLessThan(.02)
  await page.evaluate(y => scrollTo({ top: y + innerHeight * .30, behavior: 'instant' }), start)
  await expect.poll(async () => Number(await world.getAttribute('data-hero-progress'))).toBeGreaterThan(.45)
  await expect(world).toHaveAttribute('data-scene', 'hero')
  await page.evaluate(y => scrollTo({ top:y, behavior:'instant' }), start)
  await expect.poll(async () => Number(await world.getAttribute('data-hero-progress'))).toBeLessThan(.02)
  expect(violations).toEqual([])
})
