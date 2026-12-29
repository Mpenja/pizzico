import { expect, test, type Page } from '@playwright/test';
import { INFO, STORIES } from '../src/cards-data';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
const wide = (p: Page) => p.evaluate(() => { const s = document.querySelector('.scroll')!; const out: string[] = s.scrollWidth > s.clientWidth + 1 ? ['scrolls sideways'] : []; for (const e of s.querySelectorAll('h1,p,button,a,img')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) out.push(`${e.tagName} ${e.textContent?.slice(0, 20)} off the side`); } return out; });
for (const [name, width, height] of [['iphone', 393, 759], ['small', 360, 600]] as const) test(`every card and story on ${name}`, async ({ page }) => {
  test.setTimeout(400_000); const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.setViewportSize({ width, height }); await page.goto('/#test'); await page.waitForTimeout(400); expect(await page.evaluate(() => { const n = document.querySelector('.sea nav')!; return n.scrollWidth <= n.clientWidth + 1; })).toBe(true); await shot(page, `M-${name}-home`);
  await page.getByRole('button', { name: 'Meet the cards' }).click(); await page.waitForTimeout(400); await shot(page, `M-${name}-gallery`); await expect(page.locator('.th')).toHaveCount(78); expect(await wide(page)).toEqual([]);
  await page.locator('.th').first().click(); const seen = new Set<string>(); const bad: string[] = [];
  for (let i = 0; i < 78; i++) {
    const src = (await page.locator('.frame img').getAttribute('src'))!, id = /\/(\w+)\.webp/.exec(src)![1]!; seen.add(id);
    await expect(page.locator('.one')).toContainText(INFO[id]!.look); if (INFO[id]!.src) expect(await page.locator('.src a').count()).toBe(INFO[id]!.src!.length); bad.push(...(await wide(page)).map(x => `${id}: ${x}`));
    if (['t0', 't13', 't20', 'c13', 's7'].includes(id)) { await expect(page.locator('.frame img')).toHaveAttribute('src', /large/); await page.waitForTimeout(150); await shot(page, `M-${name}-${id}`); }
    if (i < 77) await page.getByRole('button', { name: 'Next card' }).click();
  }
  expect(seen.size).toBe(78); expect(bad).toEqual([]); await expect(page.getByRole('button', { name: 'Next card' })).toBeDisabled();
  // the original, a closer look, a term, and back to the same place
  await page.getByRole('button', { name: 'Original' }).click(); await expect(page.locator('.frame img')).toHaveAttribute('src', /original/); await page.locator('.frame').click(); await page.waitForTimeout(300); await shot(page, `M-${name}-zoom`); expect(await page.evaluate(() => { const p = document.querySelector('.pan')!; return p.scrollHeight > p.clientHeight * 1.5; })).toBe(true); await page.locator('.zoom button').click(); await expect(page.locator('.zoom')).toHaveCount(0);
  await page.locator('.term').first().click(); await page.waitForTimeout(100); await shot(page, `M-${name}-term`); await page.locator('.gloss button').click(); await page.getByRole('button', { name: 'Back', exact: true }).click(); await expect(page.locator('.th')).toHaveCount(78);
  await page.locator('.tales button').first().click();
  for (const s of STORIES) { await expect(page.locator('.bar .fell')).toHaveText(s.name); expect(await wide(page)).toEqual([]); await page.waitForTimeout(250); await page.screenshot({ path: `test-results/M-${name}-story-${s.id}.png` }); if (s.id === 'pack') { await expect(page.locator('.hunt .th')).toHaveCount(7); await page.locator('.hunt .th').first().click(); await page.getByRole('button', { name: 'Back', exact: true }).click(); await expect(page.locator('.bar .fell')).toHaveText(s.name); } await page.locator('.story .big').click(); }
  await expect(page.locator('.th')).toHaveCount(78); await page.getByRole('button', { name: 'Back to the title' }).click(); await expect(page.locator('.home')).toBeVisible(); expect(errors).toEqual([]);
});
test('a swipe turns to the next card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 }); await page.goto('/#test'); await page.getByRole('button', { name: 'Meet the cards' }).click(); await page.locator('[data-id=t5]').click(); await expect(page.locator('.one h1')).toHaveText('Il Papa');
  const swipe = (from: number, to: number) => page.evaluate(([a, b]) => { const s = document.querySelector('.scroll')!, t = (x: number) => new Touch({ identifier: 1, target: s, clientX: x, clientY: 300 }); s.dispatchEvent(new TouchEvent('touchstart', { touches: [t(a!)], changedTouches: [t(a!)], bubbles: true })); s.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(b!)], bubbles: true })); }, [from, to]);
  await swipe(300, 100); await expect(page.locator('.one h1')).toHaveText('Gli Amanti'); await swipe(100, 300); await expect(page.locator('.one h1')).toHaveText('Il Papa'); await swipe(200, 180); await expect(page.locator('.one h1')).toHaveText('Il Papa');
});
test('the cards can be read offline, and pictures already seen are kept', async ({ page, context }) => {
  await page.goto('/'); await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await page.reload(); await page.getByRole('button', { name: 'Meet the cards' }).click(); await page.locator('[data-id=t1]').click(); await expect(page.locator('.frame img')).toHaveAttribute('src', /large/); await page.getByRole('button', { name: 'Original' }).click(); await expect(page.locator('.frame img')).toHaveAttribute('src', /original/); await page.waitForTimeout(400);
  await context.setOffline(true); await page.reload(); await page.getByRole('button', { name: 'Meet the cards' }).click(); await page.locator('[data-id=t1]').click(); await expect(page.locator('.frame img')).toHaveAttribute('src', /large/); await page.getByRole('button', { name: 'Original' }).click(); await expect(page.locator('.frame img')).toHaveAttribute('src', /original/);
  await page.getByRole('button', { name: 'Next card' }).click(); await expect(page.locator('.one h1')).toHaveText('La Papessa'); expect(await page.locator('.frame img').evaluate(i => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(300); await page.getByRole('button', { name: 'Original' }).click(); await expect(page.locator('.pic em')).toBeVisible();
});
