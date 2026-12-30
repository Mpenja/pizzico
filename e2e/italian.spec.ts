import { expect, test, type Page } from '@playwright/test';
import { ITALIAN as LESSONS } from '../src/lessons';
import { ITALIAN } from '../src/cards-data';
test.use({ locale: 'it-IT' });
const shot = (p: Page, n: string) => p.screenshot({ path: `test-results/I-${n}.png` }), MINE = '.card.mine:not(.wait)';
/** English words anywhere on the page, spoken labels included. Source names are left out: they are titles. */
const english = (p: Page) => p.evaluate(() => {
  const bad = /\b(the|you|your|yours|and|of|with|cards?|tricks?|trumps?|play|played|hand|back|done|next|points?|hint|options|continue|easy|hard|worth|wins?|tap|coins|cups|swords|batons|king|queen|knight|jack|ace|lead|leads|close|not|now)\b/i, out: string[] = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement!; if (e.closest('.src, script, style, [lang=en]')) continue; const t = w.currentNode.textContent!.replace(/Meet the Cards|IM Fell Double Pica|SIL Open Font License|«trump»|Double Pica/g, ''); if (bad.test(t)) out.push(t); }
  for (const e of document.querySelectorAll('[aria-label],[alt]')) for (const k of ['aria-label', 'alt']) { const t = e.getAttribute(k) ?? ''; if (bad.test(t) && t !== 'Language, lingua') out.push(`${k}: ${t}`); }
  return [...new Set(out)];
});
const tight = (p: Page) => p.evaluate(() => { const out: string[] = []; const l = document.querySelector('.left')?.getBoundingClientRect(), m = document.querySelector('.board .say')?.getBoundingClientRect(); if (l && m && l.bottom > m.top + 1) out.push('stock count under the message'); const t1 = document.querySelector('.result h1'); if (t1 && t1.getBoundingClientRect().top < 0) out.push('result title off the top'); for (const e of document.querySelectorAll('.big, .seg button, .row, .bar, .sea nav, .done, .body, .foot, .tag, .sheet > header')) if (e.scrollWidth > e.clientWidth + 1) out.push(`${e.className || e.tagName}: ${e.textContent!.slice(0, 40)}`); const b = document.querySelector('.step .body'); if (b && b.scrollHeight > b.clientHeight + 1) out.push('lesson text cut off'); for (const s of document.querySelectorAll('.say')) if (s.scrollHeight > s.clientHeight + 1) out.push(`message too long: ${s.textContent}`); for (const e of document.querySelectorAll('.step .pc')) { const r = e.getBoundingClientRect(), f = document.querySelector('.foot')!.getBoundingClientRect(); if (r.width < 48 || r.bottom > f.top + 9 && e.closest('.body')) out.push('lesson card squeezed'); } return out; });
const check = async (p: Page, at: string, bad: string[]) => { bad.push(...(await english(p)).map(x => `${at} English: ${x}`), ...(await tight(p)).map(x => `${at} ${x}`)); };

for (const [name, width, height] of [['iphone', 393, 759], ['small', 360, 600]] as const) {
  test(`Italian: title, sheets and lessons on ${name}`, async ({ page }) => {
    const bad: string[] = [], errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
    await page.setViewportSize({ width, height }); await page.goto('/#test'); await page.waitForTimeout(400); expect(await page.evaluate(() => document.documentElement.lang)).toBe('it'); await check(page, 'title', bad); await shot(page, `${name}-home`);
    for (const s of ['Regole', 'Opzioni', 'Crediti']) { await page.getByRole('button', { name: s }).click(); await page.waitForTimeout(150); await check(page, s, bad); await shot(page, `${name}-${s}`); await page.getByRole('button', { name: 'Fine' }).click(); }
    await page.getByRole('button', { name: 'Impara' }).click(); await check(page, 'menu', bad); await shot(page, `${name}-lessons`); await page.locator('.list button').first().click();
    for (const [i, l] of LESSONS.entries()) for (const [j, s] of l.steps.entries()) {
      const at = `${i + 1}.${j + 1}`; await expect(page.locator('.step h1')).toHaveText(s.big); await check(page, at, bad);
      if (s.ask) { for (const c of Object.keys(s.ask.no)) { await page.locator(`[data-id=${c}]`).click(); await expect(page.locator('.say')).toContainText('Non questa'); await check(page, `${at} ${c}`, bad); } for (const c of s.ask.right) await page.locator(`[data-id=${c}]`).click(); await expect(page.locator('.say')).toContainText('Esatto'); }
      await check(page, `${at} end`, bad); await page.waitForTimeout(100); await shot(page, `${name}-${at}`); await page.locator('[data-go]').click();
    }
    expect([...new Set(bad)]).toEqual([]); expect(errors).toEqual([]);
  });
  test(`Italian: every card and story on ${name}`, async ({ page }) => {
    test.setTimeout(300_000); const bad: string[] = []; await page.setViewportSize({ width, height }); await page.goto('/'); await page.getByRole('button', { name: 'Le carte' }).click(); await check(page, 'gallery', bad); await shot(page, `${name}-gallery`); await page.locator('.th').first().click();
    for (let i = 0; i < 78; i++) {
      const id = /\/(\w+)\.webp/.exec((await page.locator('.frame img').getAttribute('src'))!)![1]!; await expect(page.locator('.one')).toContainText(ITALIAN.info[id]!.look); await check(page, id, bad); if (['t7', 't13', 'c13'].includes(id)) { await page.waitForTimeout(350); await shot(page, `${name}-${id}`); }
      for (const t of await page.locator('.term').all()) { await t.click(); await expect(page.locator('.gloss p')).not.toBeEmpty(); await check(page, `${id} term`, bad); await page.locator('.gloss button').click(); }
      if (i < 77) await page.getByRole('button', { name: 'Carta successiva' }).click();
    }
    await page.getByRole('button', { name: 'Indietro' }).click(); await page.locator('.tales button').first().click();
    for (const s of ITALIAN.stories) { await expect(page.locator('.bar .fell')).toHaveText(s.name); await check(page, s.id, bad); await page.waitForTimeout(250); await shot(page, `${name}-story-${s.id}`); for (const t of await page.locator('.term').all()) { await t.click(); await expect(page.locator('.gloss p')).not.toBeEmpty(); await page.locator('.gloss button').click(); } await page.locator('.story .big').click(); }
    expect([...new Set(bad)]).toEqual([]);
  });
  test(`Italian: a guided hand on ${name}`, async ({ page }) => {
    test.setTimeout(500_000); const bad: string[] = [], errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
    await page.setViewportSize({ width, height }); await page.goto('/#test');
    // every message in the bar is looked at as it appears, however briefly it stays
    await page.evaluate(() => { const w = window as any; w.said = {}; new MutationObserver(() => { for (const s of document.querySelectorAll('.say, .tag')) { const t = s.textContent!; if (t) w.said[t] = s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1; } }).observe(document.body, { subtree: true, childList: true, characterData: true }); });
    await page.getByRole('button', { name: 'Impara' }).click(); await page.getByRole('button', { name: 'Gioca una mano guidata' }).click(); let n = 0;
    for (let i = 0; i < 9000 && !(await page.locator('.sheet.result').count()); i++) {
      const far = page.locator('[data-points]'); if (await far.count()) { await check(page, 'ending', bad); await page.waitForTimeout(6500); await shot(page, `${name}-ending`); await far.click(); continue; }
      const t = page.locator('.tip'); if (await t.count()) { await check(page, 'tip', bad); await page.waitForTimeout(350); await shot(page, `${name}-tip${++n}`); await t.getByRole('button').click(); if (n === 3) { await page.getByRole('button', { name: 'Carte viste' }).click(); await check(page, 'seen', bad); await shot(page, `${name}-seen`); await page.getByRole('button', { name: 'Fine' }).click(); await page.getByRole('button', { name: 'Aiuto' }).click(); await expect(page.locator('.pick')).toHaveCount(1, { timeout: 8000 }); await page.waitForTimeout(350); await shot(page, `${name}-hint`); } continue; }
      const d = page.locator('[data-act=declare]'); if (await d.count()) { await shot(page, `${name}-offer`); await d.click({ timeout: 900 }).catch(() => {}); continue; }
      const c = page.locator(`${MINE}:not(.dim)`); if (!(await c.count())) { await page.waitForTimeout(30); continue; }
      const dim = page.locator(`${MINE}.dim`); await page.waitForTimeout(350); if (i % 5 === 0) await check(page, 'table', bad); if (await dim.count()) await dim.first().click({ position: { x: 16, y: 50 }, timeout: 2000 }).catch(() => {});
      const up = page.locator('.pick'), id = await (await up.count() ? up : c).first().getAttribute('data-card'); for (let k = 0; k < 2 && await page.locator(`${MINE}[data-card=${id}]`).count(); k++) await page.locator(`[data-card=${id}]`).click({ position: { x: 16, y: 50 }, timeout: 2500 }).catch(() => {});
    }
    await check(page, 'result', bad); await shot(page, `${name}-result`); await page.locator('[data-review]').click(); await expect(page.locator('.back')).toContainText('La prossima volta', { timeout: 60_000 }); await page.waitForTimeout(300); await check(page, 'review', bad); await shot(page, `${name}-review`);
    const said: Record<string, boolean> = await page.evaluate(() => (window as any).said); for (const [t, over] of Object.entries(said)) { if (over) bad.push(`too long: ${t}`); if (/\b(the|you|your|and|trick|trump|leads|play|worth|not)\b/i.test(t)) bad.push(`English: ${t}`); }
    expect(Object.keys(said).length).toBeGreaterThan(40); expect([...new Set(bad)]).toEqual([]); expect(errors).toEqual([]);
  });
}
test('the language follows the phone, and can be changed without losing the game', async ({ page }) => {
  await page.goto('/#test'); await page.getByRole('button', { name: 'Opzioni' }).click(); await page.getByRole('switch', { name: /veloce/ }).click(); await page.getByRole('button', { name: 'Fine' }).click(); await page.getByRole('button', { name: 'Nuova partita' }).click(); await page.waitForSelector(MINE, { timeout: 60_000, state: 'attached' }).catch(() => {}); await page.getByRole('button', { name: 'Torna all’inizio' }).click();
  await expect(page.getByRole('button', { name: /^Continua/ })).toBeVisible(); const before = await page.evaluate(() => localStorage.getItem('pizzico:game'));
  await page.getByRole('button', { name: 'English' }).click(); await expect(page.getByRole('button', { name: /^Continue/ })).toBeVisible(); expect(await page.evaluate(() => [document.documentElement.lang, localStorage.getItem('pizzico:game')])).toEqual(['en-US', before]);
  await page.reload(); await page.getByRole('button', { name: 'Options' }).click(); await page.getByRole('button', { name: 'Italiano', exact: true }).last().click(); await expect(page.getByRole('button', { name: /^Continua/ })).toBeVisible();
});
for (const locale of ['it-IT', 'en-US']) test(`the fullest line under a hand fits the narrowest phone, ${locale}`, async ({ browser }) => {
  const page = await (await browser.newContext({ locale, viewport: { width: 360, height: 600 }, baseURL: 'http://127.0.0.1:4173' })).newPage(); await page.goto('/#test'); await page.getByRole('button', { name: /Nuova partita|Play a match/ }).click();
  const over = await page.evaluate(() => { const c = (window as any).pizzico, s = c.game.s, out: string[] = []; for (const p of [0, 1]) for (const owed of [true, false]) { Object.assign(s, { dealer: p, tricks: [28, 28], melds: [45, 45] }); s.matto = { by: owed ? p : -1, settled: false, since: [] }; c.layout(); for (const t of document.querySelectorAll('.tag')) if (t.scrollWidth > t.clientWidth) out.push(t.textContent!); } return out; }); expect(over).toEqual([]);
});
