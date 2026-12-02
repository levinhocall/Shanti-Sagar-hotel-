import { expect, test } from '@playwright/test';
import { isLocalPuppetRigTest } from '../src/components/puppet/rig-route';
import { ARM_LENGTHS, distance, solveArm, viewportToWorld } from '../src/components/puppet/puppet-rig';

test('two-link IK matches reachable fingertips and preserves limb lengths outside reach', () => {
  const shoulder = { x: 35, y: 60 };
  for (const scale of [.63, 1, 1.15]) {
    for (const side of [-1, 1] as const) {
      for (const target of [{ x: 114, y: 103 }, { x: 510, y: 660 }, shoulder]) {
        const arm = solveArm(shoulder, target, side, scale);
        expect(distance(arm.shoulder, arm.elbow)).toBeCloseTo(ARM_LENGTHS.upper * scale, 5);
        expect(distance(arm.elbow, arm.wrist)).toBeCloseTo(ARM_LENGTHS.forearm * scale, 5);
        expect(distance(arm.wrist, arm.tip)).toBeCloseTo(ARM_LENGTHS.finger * scale, 5);
        if (arm.reachable) expect(distance(arm.tip, target)).toBeLessThan(.05);
        else expect(distance(shoulder, arm.tip)).toBeLessThanOrEqual((72 + 64 + 29) * scale);
      }
    }
  }
  expect(viewportToWorld({ x: 0, y: 0 }, { width: 400, height: 800 })).toEqual({ x: -200, y: 400 });
  expect(viewportToWorld({ x: 400, y: 800 }, { width: 400, height: 800 })).toEqual({ x: 200, y: -400 });
});

test('public menu and production-like hostname expose no avatar or calibration renderer', async ({ page }) => {
  for (const hostname of ['shanti-sagar-hotel.meetatiwari47.workers.dev', 'shanti-public.test', 'localhost.example']) {
    expect(isLocalPuppetRigTest({ hostname, search: '?puppet=rig-test' })).toBe(false);
  }
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#menu', { waitUntil: 'domcontentloaded' });
  const dish = page.locator('[data-puppet-target="dish"]').first();
  await dish.click();
  await expect(dish).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.puppet-canvas, [data-puppet-mode], .mascot')).toHaveCount(0);
  expect(requests.some(url => /PuppetStage|images\/mascot\//.test(url))).toBe(false);
});

test('local calibration respects reduced motion and denied WebGL; native navigation remains available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?puppet=rig-test', { waitUntil: 'domcontentloaded' });
  const fallback = page.locator('[data-puppet-mode="fallback"]');
  await expect(fallback).toContainText('reduced motion');
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('link', { name: 'View Menu' }).click();
  await expect(page).toHaveURL(/#delivery-menu$/);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args: Parameters<typeof original>) {
      return args[0] === 'webgl2' ? null : Reflect.apply(original, this, args);
    } as typeof original;
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?puppet=rig-test', { waitUntil: 'domcontentloaded' });
  await expect(fallback).toContainText('3D unavailable');
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('local seven-state rig tracks actual dish bounds, touches with its projected fingertip and releases', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium', 'Calibration uses Chromium software WebGL in CI.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?puppet=rig-test', { waitUntil: 'domcontentloaded' });
  const rig = page.locator('[data-puppet-mode="rig-test"]');
  const canvas = rig.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 15000 });
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(canvas).toHaveCSS('pointer-events', 'none');
  await expect(rig).toHaveAttribute('data-phase', 'IDLE');
  const dish = page.locator('[data-puppet-target="dish"]').first();
  await rig.evaluate(node => {
    const states = new Set([node.getAttribute('data-phase')]);
    new MutationObserver(() => {
      states.add(node.getAttribute('data-phase'));
      node.setAttribute('data-observed', Array.from(states).join(' '));
    }).observe(node, { attributes: true, attributeFilter: ['data-phase'] });
  });
  await dish.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(rig).toHaveAttribute('data-input', 'scroll');
  await expect(page.locator('[data-puppet-contact="true"]')).toHaveCount(1, { timeout: 10000 });
  await expect(rig).toHaveAttribute('data-contact-error', /^([0-3]\.\d\d|4\.00)$/);
  await expect(rig).toHaveAttribute('data-observed', /IDLE OBSERVING TRACKING ANTICIPATING REACHING PRESENTING/);
  await expect(rig).toHaveAttribute('data-observed', /RETURNING/);
  await expect(rig).toHaveAttribute('data-phase', 'IDLE');
  if (isMobile) await dish.tap();
  else await dish.focus();
  await expect(rig).toHaveAttribute('data-input', isMobile ? 'touch' : 'focus');
  await expect(rig).toHaveAttribute('data-target', (await dish.getAttribute('data-dish-id'))!);
  await expect(dish).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(rig).toHaveAttribute('data-phase', 'IDLE');
  await expect(page.locator('[data-puppet-contact="true"]')).toHaveCount(0);
  await canvas.dispatchEvent('webglcontextlost');
  await expect(page.locator('[data-puppet-mode="fallback"]')).toContainText('3D unavailable');
  await expect(page.locator('canvas')).toHaveCount(0);
});
