import { expect, test } from '@playwright/test';
for (const [name, locale, width, height] of [['small', 'en-US', 360, 600], ['iphone', 'it-IT', 393, 759]] as const) test(`choosing a card back, ${name}`, async ({ browser }) => {
  const ctx = await browser.newContext({ locale, viewport: { width, height }, baseURL: 'http://127.0.0.1:4173' }), page = await ctx.newPage(), bad: string[] = []; page.on('pageerror', e => bad.push(String(e))); page.on('response', r => { if (r.status() >= 400) bad.push(r.url()); });
  const shot = (n: string) => page.screenshot({ path: `test-results/K-${name}-${n}.png` });
  await page.goto('/#test'); await page.getByRole('button', { name: /Options|Opzioni/ }).click(); await shot('options'); await page.locator('[data-backs]').click(); await expect(page.locator('[data-back]')).toHaveCount(24);
  await expect(page.locator('[data-back=originale]')).toHaveAttribute('aria-checked', 'true'); await page.waitForTimeout(500); await shot('top');
  for (const b of await page.locator('[data-back]').all()) { await b.click(); await expect(b).toHaveAttribute('aria-checked', 'true'); await expect(page.locator('.backs [aria-checked=true]')).toHaveCount(1); await expect(page.locator('.about b')).toHaveText((await b.innerText()).trim()); }
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.backs img')].every(i => i.naturalWidth === 440))).toBe(true); await shot('bottom');
  for (const n of ['facciata', 'corniglia', 'manarola']) { await page.locator(`[data-back=${n}]`).click(); await shot(n); } await page.locator('[data-back=jeans]').click(); expect(await page.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1)!; return s.scrollWidth <= s.clientWidth + 1; })).toBe(true);
  // back to the options, which now show the choice, then to a table that uses it
  await page.locator('.sheet').last().locator('.done').click(); await expect(page.locator('[data-backs]')).toContainText('Jeans'); await page.locator('.done').click();
  await page.getByRole('button', { name: /Play a match|Nuova partita/ }).click(); await expect(page.locator('.card .bk').first()).toHaveCSS('background-image', /backs\/jeans\.webp/); await page.waitForTimeout(4500); await shot('table');
  // it is kept, offline too, and the lesson about the stock shows it
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(2500); await ctx.setOffline(true); await page.reload(); expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--back'))).toContain('jeans');
  await page.getByRole('button', { name: /Options|Opzioni/ }).click(); await page.locator('[data-backs]').click(); await page.waitForTimeout(400); expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.backs img')].every(i => i.complete && i.naturalWidth === 440))).toBe(true); expect(bad).toEqual([]); await ctx.close();
});
test('a back that is no longer offered gives way to the original', async ({ page }) => {
  await page.goto('/'); await page.evaluate(() => localStorage.setItem('pizzico:settings', JSON.stringify({ back: 'focaccia' }))); await page.reload(); await page.getByRole('button', { name: 'Options' }).click(); await expect(page.locator('[data-backs]')).toContainText('Originale'); await page.locator('[data-backs]').click(); await expect(page.locator('[data-back=originale]')).toHaveAttribute('aria-checked', 'true');
});
