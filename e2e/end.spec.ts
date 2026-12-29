import { expect, test, type Page } from '@playwright/test';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
const MINE = '.card.mine:not(.wait)';
/** One card left to play, in a match that this trick decides. */
async function lastTrick(p: Page, win: boolean) {
  await p.goto('/#test'); await p.getByRole('button', { name: 'Options' }).click(); await p.getByRole('switch', { name: /Faster/ }).click(); await p.getByRole('button', { name: 'Done' }).click();
  await p.getByRole('button', { name: 'Play a match' }).click(); await p.locator(`${MINE}, [data-act=declare]`).first().waitFor({ timeout: 60_000 }); // a combination may be on offer first
  await p.evaluate(win => { const c = (window as any).pizzico, s = c.game.s, rest = [...Array(78).keys()].filter(x => x !== 13 && x !== 0); c.home(); Object.assign(s, { handNo: 2, turn: 0, leader: 0, led: -1, stock: [], hands: [[13], [0]], open: [[], [0]], tricks: win ? [25, 13] : [13, 25], piles: win ? [rest, []] : [[], rest], totals: win ? [60, 48] : [48, 60], mayDeclare: false, melds: [0, 0] }); s.matto = { by: 0, settled: true, since: [] }; c.table(); }, win);
  await p.waitForTimeout(500); const c = p.locator('[data-card=d14]'); await c.click(); await c.click(); await expect(p.locator('.farewell')).toBeVisible({ timeout: 10_000 });
}
for (const [name, win, width, height] of [['win', true, 393, 759], ['lose', false, 393, 759], ['win-small', true, 360, 600], ['lose-small', false, 360, 600], ['win-full', true, 430, 932], ['win-tablet', true, 768, 1024]] as const) test(`the end of a match: ${name}`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.setViewportSize({ width, height }); await lastTrick(page, win); await expect(page.locator('.farewell h1')).toHaveText(win ? 'Hai vinto!' : 'Hai perso'); if (name === 'win') { await page.waitForTimeout(1300); await shot(page, 'E-win-coming'); }
  await page.waitForTimeout(6500); await shot(page, `E-${name}`);
  const fits = await page.evaluate(() => { const b = document.querySelector('[data-points]')!.getBoundingClientRect(), w = document.querySelector('.words')!.getBoundingClientRect(); return b.bottom <= innerHeight && w.top >= 0 && w.bottom < b.top && b.right <= innerWidth; }); expect(fits).toBe(true);
  await page.locator('[data-points]').click(); await expect(page.locator('.sheet.result h1')).toHaveText(win ? 'You win!' : 'The computer wins'); await shot(page, `E-${name}-points`);
  // shown once: coming back goes straight to the points
  await page.reload(); await page.evaluate(() => (window as any).pizzico.table()); await expect(page.locator('.sheet.result')).toBeVisible(); await expect(page.locator('.farewell')).toHaveCount(0); expect(errors).toEqual([]);
});
test('with reduced motion the boats are simply home', async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 393, height: 759 }); await lastTrick(page, true); expect(await page.evaluate(() => document.getAnimations().length)).toBe(0); await expect(page.locator('.b1')).toBeVisible(); });
test('the review shows a slip, a forgotten combination and a clean hand', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 }); await lastTrick(page, true); await page.locator('[data-points]').click();
  const base = { trick: 17, led: 13, played: 12, best: 77, loss: 5.6, exact: false, lesson: 'matto', missed: null, proud: null, good: 28, of: 33 };
  for (const [n, v, text] of [['slip', base, 'about 6 points'], ['missed', { ...base, trick: 3, played: -1, best: -1, led: -1, loss: 11, exact: true, lesson: 'declare', missed: [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67] }, 'declared them for 11 points'], ['clean', { ...base, trick: 0, loss: 0, lesson: 'none', proud: { trick: 9, cards: [13, 56], worth: 9 } }, 'Nothing to regret']] as const) {
    await page.evaluate(v => { (window as any).pizzico.game.review = v; }, v); await page.locator('[data-review]').click(); await expect(page.locator('.back')).toContainText(text); await expect(page.locator('.back')).toContainText('Next time'); expect(await page.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].at(-1)!; return s.scrollWidth <= s.clientWidth + 1; })).toBe(true); await page.waitForTimeout(200); await shot(page, `E-review-${n}`); await page.getByRole('button', { name: 'Done' }).click();
  }
});
