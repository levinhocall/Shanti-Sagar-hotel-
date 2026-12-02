import { expect, test } from '@playwright/test';

test('photographic inspection preserves focus and labels the medium across zoom, pan and image changes', async ({ page }) => {
  await page.goto('/?dish=masala-dosa');
  const dialog = page.getByRole('dialog');
  const frame = dialog.getByRole('group', { name: 'Inspect dish image' });
  await expect(dialog.getByText('Illustrative photograph', { exact: true })).toBeVisible();
  const marker = dialog.getByRole('button', { name: 'Inspect Dosa' });
  await marker.press('Enter');
  await expect(marker).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog.getByRole('status').filter({ hasText: 'roasted surface' })).toBeVisible();
  await marker.press('Escape');
  await expect(marker).toHaveAttribute('aria-expanded', 'false');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Zoom in' }).click({ clickCount: 2, delay: 50 });
  await expect(frame).toHaveAttribute('data-zoom', '2');
  await expect(dialog.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
  const image = frame.locator('.inspection-image');
  await frame.press('ArrowUp');
  await expect.poll(() => image.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42)).toBeGreaterThan(0);
  await dialog.getByRole('button', { name: 'Zoom out' }).click({ clickCount: 2, delay: 50 });
  await frame.press('ArrowRight');
  await expect(frame).toBeFocused();
  await expect(dialog.getByText('AI concept image', { exact: true })).toBeVisible();
  await frame.press('ArrowLeft');
  await expect(dialog.getByText('Illustrative photograph', { exact: true })).toBeVisible();
  await expect(frame).toHaveAttribute('data-zoom', '1');
});
