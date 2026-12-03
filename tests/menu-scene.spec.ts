import { expect, test } from '@playwright/test'

test('dish selection follows mouse, keyboard and touch without opening a modal', async ({ page, isMobile }) => {
  await page.goto('/#menu')
  const menu = page.locator('#menu')
  const dosa = menu.locator('[data-dish-id="masala-dosa"]')
  const stage = menu.locator('[data-immersive="menu"]')
  if (isMobile) await dosa.tap()
  else await dosa.hover()
  await expect(menu).toHaveAttribute('data-selected-dish', 'masala-dosa')
  await expect(stage).toHaveAttribute('data-dish', 'masala-dosa')
  await expect(dosa).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('dialog')).toBeHidden()
  await dosa.press('ArrowDown')
  const paneer = menu.locator('[data-dish-id="paneer-curry"]')
  await expect(paneer).toBeFocused()
  await expect(menu).toHaveAttribute('data-selected-dish', 'paneer-curry')
  await expect(stage).toHaveAttribute('data-dish', 'paneer-curry')
  const details = menu.getByRole('button', { name: 'View dish details' })
  await details.press('Enter')
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Paneer curry' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(details).toBeFocused()
})

test('category filtering limits both the dish list and inspection target', async ({ page }) => {
  await page.goto('/#menu')
  const menu = page.locator('#menu')
  await menu.getByRole('button', { name: 'North Indian', exact: true }).click()
  await expect(menu.locator('[data-dish-id]')).toHaveCount(1)
  await expect(menu).toHaveAttribute('data-selected-dish', 'paneer-curry')
  await expect(menu.locator('[data-immersive="menu"]')).toHaveAttribute('data-dish', 'paneer-curry')
  await menu.getByRole('button', { name: 'All', exact: true }).click()
  const last = menu.locator('[data-dish-id]').last()
  await last.press('Home')
  await expect(menu.locator('[data-dish-id]').first()).toBeFocused()
})

test('mobile quick actions stay reachable after a long scroll', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile conversion navigation is specific to narrow screens.')
  await page.goto('/')
  await page.locator('#location').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  const bar = page.getByRole('navigation', { name: 'Restaurant quick actions' })
  for (const [name, url] of [
    ['Menu', '#delivery-menu'], ['Call', 'tel:+919175216504'], ['Directions', 'https://www.google.com/maps/dir/'],
    ['Order', 'https://www.zomato.com/mumbai/shanti-sagar-pure-veg-ulhasnagar-thane/order'],
  ]) {
    const link = bar.getByRole('link', { name, exact: true })
    await expect(link).toBeInViewport({ ratio: 1 })
    expect(await link.getAttribute('href')).toContain(url)
  }
})
