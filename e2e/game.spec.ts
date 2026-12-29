import { expect, test, type Page } from '@playwright/test';
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/${n}.png` });
const MINE = '.card.mine:not(.wait)';
/** Everything that must be true whenever it is your turn. */
async function sound(p: Page) {
  const v = p.viewportSize()!;
  const bad = await p.evaluate(({ w, h }) => {
    const out: string[] = [], board = document.querySelector('.board')!.getBoundingClientRect();
    for (const e of document.querySelectorAll<HTMLElement>('.card.mine')) {
      const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > w + 1 || r.bottom > h + 1) out.push(`${e.dataset.card} off screen`);
      const at = document.elementFromPoint(r.left + 14, r.top + r.height * .6)?.closest<HTMLElement>('.card'); if (at !== e && !document.querySelector('.pick')) out.push(`${e.dataset.card} covered by ${at?.dataset.card}`);
    }
    const say = document.querySelector<HTMLElement>('.say')!, s = say.getBoundingClientRect(); if (say.scrollHeight > say.clientHeight + 1) out.push(`message too long: ${say.textContent}`);
    const slot = document.querySelector('.slot')!.getBoundingClientRect(); if (slot.bottom > s.top) out.push('trick runs into the message'); if (slot.left < board.left) out.push('trick off screen');
    for (const t of document.querySelectorAll<HTMLElement>('.tag')) if (t.scrollWidth > t.clientWidth + 1) out.push(`tag too long: ${t.textContent}`);
    return out;
  }, { w: v.width, h: v.height });
  expect(bad).toEqual([]);
}
/** Waits for your turn, saying "Not now" if the computer is waiting to hear about a combination. */
async function ready(p: Page) { for (;;) { await p.locator(`${MINE}, [data-act=later]`).first().waitFor({ timeout: 60_000 }); if (await p.locator(MINE).count()) return; await p.locator('[data-act=later]').click({ timeout: 2000 }).catch(() => {}); } }
/** Plays a hand by tapping, the way a person would. */
async function playHand(p: Page, name: string, shots = true) {
  let turns = 0, dimmed = false, declared = false, no = 0;
  for (let i = 0; i < 9000; i++) {
    const far = p.locator('[data-points]'); if (await far.count()) { await far.click(); continue; }
    if (await p.locator('.sheet.result').count()) return turns;
    const show = p.locator('.show'); if (shots && !declared && await show.count()) { declared = true; await p.waitForTimeout(350); if (await show.count()) await shot(p, `${name}-declare`); }
    const d = p.locator('[data-act=declare]'); if (await d.count()) { if (shots) await shot(p, `${name}-offer`); await d.click({ timeout: 1000 }).catch(() => {}); continue; }
    const n = await p.locator(MINE).count(); if (!n) { await p.waitForTimeout(25); continue; }
    await p.waitForTimeout(430); if (turns % 4 === 0) await sound(p);
    if (shots && (turns === 0 || turns === 12 || n === 9 || n === 6)) await shot(p, `${name}-hand${turns}`);
    const dim = p.locator(`${MINE}.dim`);
    if (await dim.count()) { const e = dim.first(); const id = await e.getAttribute('data-card'); await e.click({ position: { x: 20, y: 50 }, timeout: 2000 }); await expect(p.locator('.say')).toContainText('Not now'); await e.click({ position: { x: 20, y: 50 } }); await expect(p.locator(`[data-card=${id}].mine`)).toHaveCount(1); no++; if (shots && !dimmed) { dimmed = true; await shot(p, `${name}-no`); } }
    const ok = p.locator(`${MINE}:not(.dim)`), k = turns % await ok.count(), c = ok.nth(k), id = await c.getAttribute('data-card');
    const pos = { position: { x: 20, y: 50 }, timeout: 3000 }; if (!(await p.locator(`.pick[data-card=${id}]`).count())) await c.click(pos);
    await p.waitForTimeout(turns < 3 ? 420 : 40); if (shots && turns === 1) await shot(p, `${name}-lift`);
    await p.locator(`[data-card=${id}]`).click(pos); await expect(p.locator(`${MINE}[data-card=${id}]`)).toHaveCount(0); turns++;
    if (shots && turns === 3) { await p.waitForTimeout(480); await shot(p, `${name}-trick`); await p.waitForTimeout(1050); await shot(p, `${name}-draw`); }
  }
  throw new Error('hand never ended');
}
for (const [name, width, height] of [['iphone', 393, 759], ['safari', 390, 664], ['small', 360, 600]] as const) test(`a whole match on ${name}`, async ({ page }) => {
  test.setTimeout(900_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.setViewportSize({ width, height }); await page.goto('/#test'); await page.waitForTimeout(600); await shot(page, `${name}-home`);
  for (const s of ['How to play', 'Options', 'Credits']) { await page.getByRole('button', { name: s }).click(); await page.waitForTimeout(300); await shot(page, `${name}-${s.replace(/ /g, '')}`); expect(await page.evaluate(() => document.querySelector('.sheet')!.scrollWidth <= innerWidth)).toBe(true); if (s === 'Options') await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click(); }
  await page.getByRole('button', { name: 'Play a match' }).click();
  expect(await playHand(page, name)).toBe(39); await page.waitForTimeout(300); await shot(page, `${name}-score`);
  const mazzo = await page.evaluate(() => { const r = (window as any).pizzico.game.result; return r[0].mazzo + r[1].mazzo; }); expect(mazzo).toBe(91);
  await page.locator('[data-review]').click(); await expect(page.locator('.back')).toContainText('Next time', { timeout: 60_000 }); await page.waitForTimeout(300); await shot(page, `${name}-review`); await page.getByRole('button', { name: 'Done' }).click();
  await page.locator('[data-next]').click(); await ready(page);
  // closed in the middle of a hand, it carries on where it was
  const before = await page.evaluate(() => localStorage.getItem('pizzico:game')); await page.reload(); await page.waitForTimeout(500); await shot(page, `${name}-continue`); await page.getByRole('button', { name: /Continue/ }).click(); await ready(page);
  expect(await page.evaluate(() => localStorage.getItem('pizzico:game'))).toBe(before);
  if (name === 'iphone') { expect(await playHand(page, `${name}2`, false)).toBe(39); await expect(page.locator('.sheet.result h1')).toHaveText(/You win!|The computer wins|draw/); await shot(page, `${name}-end`); }
  expect(errors).toEqual([]);
});
test('a hint lifts a card that may be played', async ({ page }) => {
  await page.goto('/#test'); await page.getByRole('button', { name: 'Options' }).click(); await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Play a match' }).click(); await ready(page); if (await page.locator('[data-act=later]').count()) await page.locator('[data-act=later]').click();
  await ready(page); await page.getByRole('button', { name: 'Hint' }).click(); await expect(page.locator('.pick')).toHaveCount(1, { timeout: 5000 }); await expect(page.locator('.pick.dim')).toHaveCount(0); await expect(page.locator('.say')).toContainText('Try '); await page.waitForTimeout(400); await sound(page); await shot(page, 'hint');
});
test('works offline, with every card and the computer’s thinking', async ({ page, context }) => {
  await page.goto('/#test'); await page.evaluate(async () => { await navigator.serviceWorker.ready; }); await context.setOffline(true); await page.reload();
  await page.getByRole('button', { name: 'Hard' }).click(); await page.getByRole('button', { name: 'Options' }).click(); await page.getByRole('switch', { name: /Faster/ }).click(); await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Play a match' }).click(); await ready(page);
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.card img')].filter(i => i.naturalWidth > 0).length)).toBe(78);
  for (let t = 0; t < 3; t++) { await ready(page); const l = page.locator('[data-act=later]'); if (await l.count()) await l.click(); const c = page.locator(`${MINE}:not(.dim)`).first(), id = await c.getAttribute('data-card'); await page.waitForTimeout(400); await c.click({ position: { x: 20, y: 50 } }); await page.locator(`[data-card=${id}]`).click({ position: { x: 20, y: 50 } }); await page.waitForTimeout(1200); }
});
