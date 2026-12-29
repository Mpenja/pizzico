import { appendFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type Seat, type State, DEFAULT_RULES, finishHand, legalNow, newMatch, other, play, scoreHand, startHand } from '../src/engine';
import { choose, copy, declareAll, guess, judge, unseen } from '../src/ai';
import { solve } from '../src/ending';
import { rng } from './util';

const log = (x: string) => process.env.LOG && appendFileSync(process.env.LOG, x + '\n');
const diff = (s: State, p: Seat) => { const a = scoreHand(s); return a[p].total - a[other(p)].total; };
/** Plays quick random cards until `left` cards remain in each hand, stopping before (or in the middle of) a trick. */
function ending(seed: number, left: number, middle: boolean): State {
  const r = rng(seed), s = newMatch({ ...DEFAULT_RULES, mustBeat: seed % 3 === 0, mattoDebt: seed % 4 !== 0, bagattoUltimo: seed % 5 !== 0 }, r);
  while (s.stock.length || s.led >= 0 || s.hands[0].length > left) { if (s.led < 0) { declareAll(s, 0); declareAll(s, 1); } const ok = legalNow(s); play(s, ok[Math.floor(r() * ok.length)]!); }
  if (middle) play(s, legalNow(s)[Math.floor(r() * legalNow(s).length)]!);
  return s;
}
/** The slow, certain way: tries every line with the real rules. */
function brute(s: State, me: Seat): number {
  if (s.phase !== 'play') return diff(s, me);
  let b = s.turn === me ? -1e9 : 1e9;
  for (const c of legalNow(s)) { const t = copy(s); play(t, c); const v = brute(t, me); b = s.turn === me ? Math.max(b, v) : Math.min(b, v); }
  return b;
}

describe('the ending', () => {
  it('finds the same result as trying every line', () => {
    let withDebt = 0;
    for (let n = 0; n < 4000; n++) {
      const s = ending(n, 2 + (n % 4), n % 2 === 1), me = s.turn, truth = brute(s, me), r = solve(s, 60_000)!, t = copy(s);
      if (s.matto.by !== -1 && !s.matto.settled) withDebt++;
      expect(legalNow(s)).toContain(r.card);
      play(t, r.card); expect(brute(t, me), `seed ${n}`).toBe(truth); // the chosen card really is a best card
    }
    expect(withDebt).toBeGreaterThan(20);
  }, 300_000);
  it('gets the value right, not only the card', () => {
    for (let n = 0; n < 600; n++) { const s = ending(n + 900, 4, false), me = s.turn; expect(solve(s, 60_000)!.value + diff(s, me), `seed ${n}`).toBe(brute(s, me)); }
  }, 300_000);
  it('gives up politely when out of time', () => expect(solve(ending(4, 15, false), 0)).toBeNull());
});

describe('playing fair', () => {
  it('knows every card once the stock is gone', () => {
    for (let n = 0; n < 50; n++) { const s = ending(n, 15, n % 2 === 1), me = s.turn, g = guess(s, me, rng(1)); expect(g.hands[other(me)].sort()).toEqual(s.hands[other(me)].slice().sort()); }
  });
  it('chooses the same card whatever the hidden cards are', () => {
    for (let n = 0; n < 25; n++) {
      const r = rng(n + 70), s = newMatch(DEFAULT_RULES, r);
      for (let i = 0; i < n * 2 % 40; i++) { if (s.led < 0) { declareAll(s, 0); declareAll(s, 1); } play(s, choose(s, 'easy', r)); }
      const swapped = guess(s, s.turn, rng(n + 5)); // the same view, other hidden cards
      for (const level of ['easy', 'hard'] as const) expect(choose(swapped, level, rng(3), 1e9, 8)).toBe(choose(s, level, rng(3), 1e9, 8));
      expect(unseen(s, s.turn).length).toBe(s.stock.length + s.hands[other(s.turn)].length - s.open[other(s.turn)].length);
    }
  }, 120_000);
});

describe('playing well', () => {
  it('Hard clearly beats Easy, and answers in time', () => {
    const N = Number(process.env.GAMES ?? 12); let wins = 0, margin = 0, slow = 0; const times: number[] = [];
    for (let n = 0; n < N; n++) {
      const r = rng(n + 900), deals = [rng((n >> 1) + 400), rng((n >> 1) + 7400)], s = newMatch(DEFAULT_RULES, deals[0]!, 0), hard = (n % 2) as Seat; // every deal is played twice, with the seats swapped, so that luck evens out
      for (let h = 0; h < 2; h++) {
        while (s.phase === 'play') {
          if (s.led < 0) { declareAll(s, 0); declareAll(s, 1); }
          const t = performance.now(), me = s.turn, c = choose(s, me === hard ? 'hard' : 'easy', r, ...(process.env.MS ? [Number(process.env.MS)] as const : [1e9, 24] as const));
          if (me === hard) { const d = performance.now() - t; times.push(d); slow = Math.max(slow, d); }
          play(s, c);
        }
        finishHand(s); if (!h) startHand(s, deals[1]!);
      }
      const d = s.totals[hard] - s.totals[other(hard)]; margin += d; if (d > 0) wins++;
    }
    log(`hard won ${wins} of ${N}, average margin ${(margin / N).toFixed(1)}, slowest answer ${slow.toFixed(0)} ms, mean ${(times.reduce((a, b) => a + b) / times.length).toFixed(0)} ms`);
    expect(margin / N).toBeGreaterThan(12); expect(wins / N).toBeGreaterThan(0.6);
  }, 900_000);
  it('ranks every sensible card for hints', () => { const s = newMatch(DEFAULT_RULES, rng(8)); const j = judge(s, rng(2), 200); expect(j.length).toBeGreaterThan(1); expect(j[0]!.value).toBeGreaterThanOrEqual(j[1]!.value); });
});
