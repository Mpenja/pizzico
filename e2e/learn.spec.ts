import { expect, test, type Page } from '@playwright/test';
import { LESSONS } from '../src/lessons';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
/** Nothing on a lesson page may be cut off, squeezed or run into its neighbour. */
const fits = (p: Page) => p.evaluate(() => {
  const out: string[] = [], step = document.querySelector('.step')!, kids = [...step.children, ...step.querySelector('.body')!.children].map(e => [e, e.getBoundingClientRect()] as const);
  for (const [e, r] of kids) if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1) out.push(`${e.className || e.tagName} off screen`);
  const body = step.querySelector('.body')!; if (body.scrollHeight > body.clientHeight + 1) out.push(`body overflows by ${body.scrollHeight - body.clientHeight}`);
  for (const e of step.querySelectorAll('.pc')) { const r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > document.querySelector('.foot')!.getBoundingClientRect().bottom) out.push('card runs off'); if (e.matches('.alone .pick6 .pc') && r.bottom > document.querySelector('.foot')!.getBoundingClientRect().top + 1) out.push('card runs into the button'); if (r.width < 48) out.push(`tiny card ${r.width}`); if (r.left < 0 || r.right > innerWidth) out.push('card off screen'); if (Math.abs(r.height / r.width - 1.75) > .05) out.push(`squashed card ${(r.height / r.width).toFixed(2)}`); const b = body.getBoundingClientRect(); if (body.contains(e) && (r.bottom > b.bottom + 1 || r.top < body.querySelector('p')!.getBoundingClientRect().bottom - 1)) out.push('card runs into something'); }
  return out;
});
for (const [name, width, height] of [['iphone', 393, 759], ['safari', 390, 664], ['small', 360, 600], ['large', 430, 839]] as const) test(`all seven lessons on ${name}`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.setViewportSize({ width, height }); await page.goto('/#test'); await page.waitForTimeout(400); await shot(page, `L-${name}-home`); await page.getByRole('button', { name: 'Learn to play' }).click(); await page.waitForTimeout(200); await shot(page, `L-${name}-menu`);
  await page.locator('.list button').first().click(); const bad: string[] = [];
  for (const [i, l] of LESSONS.entries()) for (const [j, s] of l.steps.entries()) {
    await expect(page.locator('.step h1')).toHaveText(s.big); const at = `${i + 1}.${j + 1}`;
    if (s.ask) {
      await expect(page.locator('[data-go]')).toBeHidden(); bad.push(...(await fits(page)).map(x => `${at} ${x}`)); if (j % 2) await shot(page, `L-${name}-${at}`);
      for (const c of Object.keys(s.ask.no)) { await page.locator(`[data-id=${c}]`).click(); await expect(page.locator('.say')).toContainText('Not that one'); bad.push(...(await fits(page)).map(x => `${at} wrong ${c}: ${x}`)); }
      for (const c of s.ask.right) await page.locator(`[data-id=${c}]`).click(); await expect(page.locator('.say')).toContainText('That’s right');
    }
    bad.push(...(await fits(page)).map(x => `${at} ${x}`)); await page.waitForTimeout(120); await shot(page, `L-${name}-${at}b`); await page.locator('[data-go]').click();
  }
  expect([...new Set(bad)]).toEqual([]); await expect(page.locator('.board')).toBeVisible();
  // coming back, every lesson is ticked
  await page.getByRole('button', { name: 'Back to the title' }).click(); await page.getByRole('button', { name: 'Learn to play' }).click(); await expect(page.locator('.list i', { hasText: '✓' })).toHaveCount(7); expect(errors).toEqual([]);
});
test('the guided first hand gives each piece of advice once, and plays to the end', async ({ page }) => {
  const MINE = '.card.mine:not(.wait)', errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.setViewportSize({ width: 390, height: 664 }); await page.goto('/#test'); await page.getByRole('button', { name: 'Options' }).click(); await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Learn to play' }).click(); await page.getByRole('button', { name: /guided first hand/ }).click(); const tips: string[] = []; let seen = false;
  for (let i = 0; i < 6000 && !(await page.locator('.sheet.result').count()); i++) {
    const far = page.locator('[data-points]'); if (await far.count()) { await far.click(); continue; }
    const t = page.locator('.tip'); if (await t.count()) { tips.push(await t.locator('b').innerText()); await page.waitForTimeout(330); await shot(page, `G-tip${tips.length}`); await t.getByRole('button').click(); continue; }
    const d = page.locator('[data-act=declare]'); if (await d.count()) { await d.click({ timeout: 900 }).catch(() => {}); continue; }
    const c = page.locator(`${MINE}:not(.dim)`); if (!(await c.count())) { await page.waitForTimeout(30); continue; }
    if (tips.length > 3 && !seen) { seen = true; await page.getByRole('button', { name: 'Seen cards' }).click(); await expect(page.locator('.grp .chip')).toHaveCount(78); await shot(page, 'G-seen'); await page.getByRole('button', { name: 'Done' }).click(); await page.getByRole('button', { name: 'Hint' }).click(); await expect(page.locator('.pick')).toHaveCount(1, { timeout: 5000 }); expect(await page.evaluate(() => { const s = document.querySelector('.say')!; return s.scrollHeight <= s.clientHeight + 1; })).toBe(true); await page.waitForTimeout(400); await shot(page, 'G-hint'); }
    await page.waitForTimeout(400); const up = page.locator('.pick'), id = await (await up.count() ? up : c).first().getAttribute('data-card'); for (let k = 0; k < 2 && await page.locator(`${MINE}[data-card=${id}]`).count(); k++) await page.locator(`[data-card=${id}]`).click({ position: { x: 16, y: 50 }, timeout: 2500 }).catch(() => {});
  }
  expect(new Set(tips).size).toBe(tips.length); expect(tips.length).toBeGreaterThan(3); expect(seen).toBe(true); await shot(page, 'G-end'); await page.getByRole('button', { name: 'Play a match' }).click(); await expect(page.locator('.board')).toBeVisible(); expect(await page.evaluate(() => (window as any).pizzico.game.s.rules.hands)).toBe(2); expect(errors).toEqual([]);
});
