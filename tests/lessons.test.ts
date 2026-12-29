import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES, card, dealFrom, isTrump, legal, melds, newMatch, points, rank, secondWins, suitIx } from '../src/engine';
import { solve } from '../src/ending';
import { LESSONS } from '../src/lessons';
import { rng } from './util';
const steps = LESSONS.flatMap(l => l.steps.map(s => [`${l.name}: ${s.big}`, s] as const)), asks = steps.filter(([, s]) => s.ask);
const step = (big: string) => steps.find(([, s]) => s.big === big)![1];
describe('the lessons', () => {
  it('are seven, with something to do in each', () => { expect(LESSONS).toHaveLength(7); for (const l of LESSONS) expect(l.steps.some(s => s.ask), l.name).toBe(true); });
  it('use real cards, each once', () => { for (const [n, s] of steps) for (const l of [s.show ?? [], s.ask?.hand ?? [], s.led ? [s.led] : []]) { expect(new Set(l).size, n).toBe(l.length); for (const c of l) if (c !== 'back') expect(card(c), `${n} ${c}`).toBeGreaterThanOrEqual(0); } });
  it.each(asks)('explains every wrong answer: %s', (_, s) => { const a = s.ask!; expect(a.hand).toEqual(expect.arrayContaining(a.right)); expect(Object.keys(a.no).sort()).toEqual(a.hand.filter(c => !a.right.includes(c)).sort()); });
  it.each(asks.filter(([, s]) => s.ask!.rule))('keeps to the rules: %s', (_, s) => {
    const a = s.ask!, led = card(s.led!), ok = legal(a.hand.map(card), led);
    for (const r of a.right) { expect(ok).toContain(card(r)); expect(secondWins(led, card(r))).toBe(a.rule === 'wins'); }
    // a wrong card is either against the rules, and the answer doesn't call it allowed, or allowed but worse, and the answer says so
    for (const [c, why] of Object.entries(a.no)) {
      if (ok.includes(card(c))) { expect(why).toMatch(/allowed|may play|loses|avoid/i); if (a.rule === 'wins') expect(secondWins(led, card(c))).toBe(false); else if (card(a.right[0]!) !== 77) expect(points(card(c))).toBeGreaterThan(points(card(a.right[0]!))); }
      else expect(why).toMatch(/must|can’t|so follow|so play|isn’t allowed/i);
    }
  });
  it('gets the highest card and the most points right', () => {
    const best = (big: string, f: (c: number) => number) => { const a = step(big).ask!; const top = a.hand.map(card).sort((x, y) => f(y) - f(x))[0]!; expect(card(a.right[0]!)).toBe(top); };
    best('Which is the highest?', rank); best('Which is worth most?', points); best('What would you give?', c => -points(c)); best('Find the trump', c => +isTrump(c));
  });
  it('shows real combinations', () => {
    const s = newMatch(DEFAULT_RULES, rng(1), 1); s.hands[0] = step('Gatti').ask!.right.map(card); expect(melds(s, 0).map(m => m.kind)).toEqual(['gatti']);
    const f = step('A family'); s.hands[0] = [...f.show!, ...f.ask!.right].map(card); expect(melds(s, 0).map(m => m.kind)).toEqual(['famiglia']); expect(new Set(s.hands[0].map(suitIx)).size).toBe(1);
  });
  it('has the right plan for Bagatto ultimo', () => {
    const l = step('Bring it home'), s = newMatch(DEFAULT_RULES, rng(1), 1); dealFrom(s, Array.from({ length: 78 }, (_, i) => i)); s.stock = []; s.leader = s.turn = 0; s.hands = [l.ask!.hand.map(card), l.show!.map(card)];
    expect(solve(s, 5000)!.card).toBe(card(l.ask!.right[0]!));
  });
});
