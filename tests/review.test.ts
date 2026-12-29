import { describe, expect, it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { type Seat, type State, DEFAULT_RULES, MATTO, card, declare, legalNow, melds, newMatch, other, play, points, scoreHand } from '../src/engine';
import { choose, compare, copy } from '../src/ai';
import { type Log, ADVICE, begin, lessonOf, replay, review } from '../src/review';
import { rng } from './util';
const diff = (s: State, p: Seat) => { const a = scoreHand(s); return a[p].total - a[other(p)].total; };
/** Plays a hand and keeps its log. `me` can be made to play badly, or to forget to declare. */
function hand(seed: number, how: (s: State, r: () => number) => number, quiet = false): { log: Log; end: State } {
  const r = rng(seed), s = newMatch(DEFAULT_RULES, r), log = begin(s);
  while (s.phase === 'play') {
    if (s.led < 0) for (const p of [0, 1] as Seat[]) if (!(quiet && p === 0)) for (let m = melds(s, p); m.length; m = melds(s, p)) { log.acts.push({ by: p, kind: m[0]!.kind, cards: m[0]!.cards.slice() }); declare(s, p, m[0]!); }
    const c = s.turn === 0 ? how(s, r) : choose(s, 'easy', r); log.acts.push(c); play(s, c);
  }
  return { log, end: s };
}
const easy = (s: State, r: () => number) => choose(s, 'easy', r);
const wild = (s: State, r: () => number) => { const l = legalNow(s); return l[Math.floor(r() * l.length)]!; };
function brute(s: State, me: Seat): number { if (s.phase !== 'play') return diff(s, me); let b = s.turn === me ? -1e9 : 1e9; for (const c of legalNow(s)) { const t = copy(s); play(t, c); const v = brute(t, me); b = s.turn === me ? Math.max(b, v) : Math.min(b, v); } return b; }

describe('looking back', () => {
  it('plays a hand again exactly as it went', () => { for (let n = 0; n < 60; n++) { const { log, end } = hand(n, easy), it = replay(JSON.parse(JSON.stringify(log))); let x = it.next(); while (!x.done) x = it.next(); expect({ ...x.value, handNo: 0, totals: 0 }).toEqual({ ...end, handNo: 0, totals: 0 }); } });
  it('knows exactly what a card cost in the last tricks', () => {
    let slips = 0; for (let n = 0; n < 200; n++) { const { log } = hand(n + 300, wild); for (const { s, act } of replay(log)) {
      if (typeof act !== 'number' || s.turn !== 0 || s.stock.length || s.hands[0].length > 4 || legalNow(s).length < 2) continue;
      const r = compare(s, act, rng(1)), t = copy(s), b = copy(s); play(t, act); play(b, r.best); expect(r.exact).toBe(true); expect(r.loss).toBe(brute(s, 0) - brute(t, 0)); expect(brute(b, 0)).toBe(brute(s, 0)); if (r.loss) slips++;
    } } expect(slips).toBeGreaterThan(30);
  }, 120_000);
  it('judges only by what the player could see', () => { // the same view with other hidden cards gives the same verdict
    for (let n = 0; n < 6; n++) { const { log } = hand(n + 40, easy); let k = 0; for (const { s, act } of replay(log)) { if (typeof act !== 'number' || s.turn !== 0 || !s.stock.length || k++ % 6) continue; const h = copy(s), hid = h.hands[1].filter(c => !h.open[1].includes(c)), pool = [...hid, ...h.stock].sort((a, b) => a - b); h.hands[1] = [...h.open[1], ...pool.splice(0, hid.length)]; h.stock = pool; expect(compare(h, act, rng(5), 10)).toEqual(compare(s, act, rng(5), 10)); } }
  }, 60_000);
  it('finds a combination that was never shown', () => { let found = 0; for (let n = 0; n < 120 && found < 3; n++) { const { log } = hand(n + 80, easy, true); let any = 0; for (const { s, act } of replay(log)) if (typeof act === 'number' && s.led < 0) any = Math.max(any, ...melds(s, 0).map(m => m.gain)); if (any < 10) continue; const r = review(log, 0, rng(2), undefined, 4, 10); if (r.missed) expect(r.loss).toBeGreaterThanOrEqual(any); if (r.missed) { found++; expect(r.lesson).toBe('declare'); } } expect(found).toBe(3); }, 120_000);
  it('says nothing about combinations that were shown', () => { for (let n = 0; n < 8; n++) expect(review(hand(n + 200, easy).log, 0, rng(2), undefined, 3, 6).missed).toBeNull(); }, 120_000);
  it('has more to say about wild play than about careful play', () => {
    const t0 = performance.now(), avg = (how: typeof wild) => { let l = 0, g = 0; for (let n = 0; n < 6; n++) { const r = review(hand(n + 500, how).log, 0, rng(3), undefined, 10, 40); l += r.loss; g += r.good / r.of; if (r.trick && !r.missed) { expect(r.best).not.toBe(r.played); expect(ADVICE[r.lesson]).toBeTruthy(); } } return [l / 6, g / 6] as const; };
    const w = avg(wild), h = avg((s, r) => choose(s, 'hard', r, 1e9, 20)); if (process.env.LOG) appendFileSync(process.env.LOG, `wild ${w.map(x => x.toFixed(2))} hard ${h.map(x => x.toFixed(2))} ms ${performance.now() - t0}\n`);
    expect(w[0]).toBeGreaterThan(h[0]); expect(h[1]).toBeGreaterThan(w[1] + 0.1);
  }, 240_000);
  it('names the kind of slip', () => {
    const s = newMatch(DEFAULT_RULES, rng(1), 1), at = (led: string, ...h: string[]) => { s.led = led ? card(led) : -1; s.hands[0] = h.map(card); };
    at('d14', 'd13', 'd2'); expect(lessonOf(s, card('d13'), card('d2'))).toBe('cheap'); at('d14', 'd13', 't0'); expect(lessonOf(s, card('d13'), MATTO)).toBe('matto');
    at('d2', 't19', 't3'); expect(lessonOf(s, card('t19'), card('t3'))).toBe('trump'); at('d13', 'd2', 'd14'); expect(lessonOf(s, card('d2'), card('d14'))).toBe('win'); at('', 'd2', 'd14'); expect(lessonOf(s, card('d2'), card('d14'))).toBe('lead'); s.stock = []; expect(lessonOf(s, card('d2'), card('d14'))).toBe('last'); expect(points(MATTO)).toBe(4);
  });
});
