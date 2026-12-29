import { describe, expect, it } from 'vitest';
import {
  type Card, type Seat, type State, DEFAULT_RULES, MATTO, card, cardId, clone, dealFrom, declare, extraHand, finishHand, legal, legalNow, matchWinner, melds, newMatch, play, points, scoreHand,
  secondWins,
} from '../src/engine';

const C = (ids: string) => ids.split(' ').filter(Boolean).map(card);
const names = (cs: Card[]) => cs.map(cardId).sort().join(' ');
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Seat 1 deals, so seat 0 leads. Hands may be short, to play out endings. */
function set(mine: string, theirs: string, stock = '', rules = {}): State {
  const s = newMatch({ ...DEFAULT_RULES, ...rules }, rng(1), 1);
  s.hands = [C(mine), C(theirs)]; s.stock = C(stock);
  return s;
}
const go = (s: State, ...ids: string[]) => ids.map(i => play(s, card(i))).at(-1)!;

describe('the pack', () => {
  it('has 78 different cards worth 52', () => {
    const all = Array.from({ length: 78 }, (_, i) => i);
    expect(new Set(all.map(cardId)).size).toBe(78);
    expect(all.every(c => card(cardId(c)) === c)).toBe(true);
    expect(all.reduce((a, c) => a + points(c), 0)).toBe(52);
  });
  it('values the counting cards', () => {
    expect(C('t0 t1 t21 d14 c13 s12 b11 t20 d10 t13').map(points)).toEqual([4, 4, 4, 4, 3, 2, 1, 0, 0, 0]);
  });
});

describe('winning a trick', () => {
  const wins = (led: string, c: string) => secondWins(card(led), card(c));
  it('goes to the higher card of the suit led', () => { expect(wins('d8', 'd9')).toBe(true); expect(wins('d14', 'd13')).toBe(false); expect(wins('d1', 'c14')).toBe(false); });
  it('goes to a trump over any suit', () => { expect(wins('d14', 't1')).toBe(true); expect(wins('t1', 'd14')).toBe(false); });
  it('goes to the higher trump, except that 20 beats 21', () => {
    expect(wins('t5', 't9')).toBe(true); expect(wins('t21', 't19')).toBe(false);
    expect(wins('t21', 't20')).toBe(true); expect(wins('t20', 't21')).toBe(false);
  });
  it('never goes to the Matto', () => { expect(wins('t0', 'd1')).toBe(true); expect(wins('d1', 't0')).toBe(false); });
});

describe('what may be played', () => {
  const may = (hand: string, led: string, beat = false) => names(legal(C(hand), card(led), beat));
  it('follows suit, and the Matto is always free', () => expect(may('d3 d14 c5 t7 t0', 'd8')).toBe('d14 d3 t0'));
  it('trumps when it cannot follow', () => expect(may('c14 s6 b9 t5 t0', 'd8')).toBe('t0 t5'));
  it('plays anything with neither', () => expect(may('c14 s6', 'd8')).toBe('c14 s6'));
  it('answers a trump with a trump, high or low', () => expect(may('t3 t18 d4', 't9')).toBe('t18 t3'));
  it('must beat a trump only under the house rule', () => {
    expect(may('t3 t18 t0 d4', 't9', true)).toBe('t0 t18'); expect(may('t3 d4', 't9', true)).toBe('t3'); expect(may('t20 t19', 't21', true)).toBe('t20');
  });
  it('plays anything on a led Matto', () => expect(may('d1 t4', 't0')).toBe('d1 t4'));
  it('refuses an illegal card', () => { const s = set('d8 c1', 'd2 c2'); go(s, 'd8'); expect(() => play(s, card('c2'))).toThrow(); });
});

describe('dealing and drawing', () => {
  it('deals 15 each and leaves 48', () => {
    const s = newMatch(DEFAULT_RULES, rng(3), 0);
    expect([s.hands[0].length, s.hands[1].length, s.stock.length]).toEqual([15, 15, 48]);
    expect(s.turn).toBe(1); // the non-dealer leads
    expect(new Set([...s.hands[0], ...s.hands[1], ...s.stock]).size).toBe(78);
  });
  it('lets the winner draw first, face up', () => {
    const s = set('d8 c1', 'd9 c2', 't5 s3'), r = go(s, 'd8', 'd9');
    expect(r.winner).toBe(1); expect(r.drew).toEqual(C('t5 s3'));
    expect(names(s.hands[1])).toBe('c2 t5'); expect(names(s.hands[0])).toBe('c1 s3');
    expect(s.open.map(names)).toEqual(['s3', 't5']); expect(s.turn).toBe(1);
  });
});

describe('combinations', () => {
  const list = (s: State, p: Seat = 0) => melds(s, p).map(m => `${m.kind} ${m.gain}`).sort();
  it('finds each kind', () => {
    expect(list(set('t0 t1 t21 d2', 'c1'))).toEqual(['gatti 10']);
    expect(list(set('d11 d12 d13 d14', 'c1'))).toEqual(['famiglia 10']);
    expect(list(set('d12 c12 s12', 'c1'))).toEqual(['terno 5']);
    expect(list(set('d12 c12 s12 b12', 'c1'))).toEqual(['quaterno 10']);
    expect(list(set('t1 t2 t3 t4 t5 t6 t7 t8 t9 t10', 'c1'))).toEqual(['trionfi 10']);
  });
  it('does not count the Matto as a trump', () => expect(list(set('t0 t2 t3 t4 t5 t6 t7 t8 t9 t10', 'c1'))).toEqual([]));
  it('lets one card serve in several', () => expect(list(set('d11 d12 d13 d14 c14 s14', 'c1'))).toEqual(['famiglia 10', 'terno 5']));
  it('grows trumps and three of a kind for the difference only', () => {
    const s = set('t2 t3 t4 t5 t6 t7 t8 t9 t10 t11 d12 c12 s12 d1', 'd2 c3', 't12 c4 b12 c5');
    for (const m of melds(s, 0)) declare(s, 0, m);
    expect(s.melds[0]).toBe(15); expect(list(s)).toEqual([]);
    s.hands[1] = C('d2 c3'); go(s, 'd1', 'd2'); // the other side wins and draws the trump
    expect(list(s)).toEqual([]);
    s.hands[0].push(card('t12'), card('b12'));
    expect(list(s)).toEqual(['quaterno 5', 'trionfi 1']);
    for (const m of melds(s, 0)) declare(s, 0, m);
    expect(s.melds[0]).toBe(21);
  });
  it('closes once a card is led and opens again after a draw', () => {
    const s = set('d12 c12 s12 d8', 'd9 c1 c2 c3', 'c4 c5');
    go(s, 'd8'); expect(melds(s, 0)).toEqual([]);
    go(s, 'd9'); expect(list(s)).toEqual(['terno 5']);
  });
  it('is shut when nothing was drawn', () => { const s = set('d12 c12 s12 d8', 'd9 c1 c2 c3'); go(s, 'd8', 'd9'); expect(melds(s, 0)).toEqual([]); });
  it('needs every card still in the hand', () => { const s = set('d12 c12 s12', 'd13 c1 c2', 'b12 c5'); s.leader = s.turn = 0; go(s, 'd12', 'd13'); expect(list(s)).toEqual([]); });
  it('shows the cards declared', () => { const s = set('t0 t1 t21 d2', 'c1'); declare(s, 0, melds(s, 0)[0]!); expect(names(s.open[0])).toBe('t0 t1 t21'); expect(() => declare(s, 0, { kind: 'gatti', cards: C('t0 t1 t21'), gain: 10 })).toThrow(); });
  it('can leave out gatti and three of a kind', () => expect(list(set('t0 t1 t21 d12 c12 s12', 'c1', '', { gatti: false, terno: false }))).toEqual([]));
});

describe('the Matto', () => {
  it('goes back to its owner and the other side takes the trick', () => {
    const s = set('d14 c1', 't0 c2'), r = go(s, 'd14', 't0');
    expect(r.winner).toBe(0); expect(s.tricks).toEqual([1, 0]); expect(names(s.piles[0])).toBe('d14'); expect(names(s.piles[1])).toBe('t0');
  });
  it('is paid for with a worthless card from a later trick', () => {
    const s = set('d14 c1 c4', 't0 c2 s3'); go(s, 'd14', 't0'); const r = go(s, 'c1', 'c2');
    expect(points(r.paid)).toBe(0); expect(s.matto.settled).toBe(true); expect(s.piles[1]).toContain(MATTO); expect(s.piles[0]).toHaveLength(2);
  });
  it('waits for a worthless card, then pays the cheapest at the end', () => {
    const s = set('d2 c11 s1', 't0 c14 s13'); go(s, 'd2', 't0');
    expect(go(s, 'c11', 'c14').paid).toBe(-1);
    s.hands[0] = C('s12'); expect(cardId(go(s, 's13', 's12').paid)).toBe('c11');
  });
  it('is lost if its owner wins nothing afterwards', () => {
    const s = set('d14 c14', 't0 c2'); go(s, 'd14', 't0'); expect(go(s, 'c14', 'c2').paid).toBe(MATTO); expect(s.piles[0]).toContain(MATTO);
  });
  it('is lost when played to the last trick, and only later tricks can pay for it', () => {
    const s = set('d1 c14', 'd9 t0'); go(s, 'd1', 'd9'); expect(go(s, 't0', 'c14').paid).toBe(MATTO); expect(s.piles[1]).not.toContain(MATTO);
  });
  it('costs nothing without the debt', () => { const s = set('d14 c14', 't0 c2', '', { mattoDebt: false }); go(s, 'd14', 't0'); go(s, 'c14', 'c2'); expect(s.piles[1]).toContain(MATTO); });
});

describe('Bagatto ultimo', () => {
  it('pays whoever wins the last trick with the Bagatto in it', () => {
    let s = set('t1', 'd14'); go(s, 't1', 'd14'); expect(scoreHand(s).map(x => x.ultimo)).toEqual([20, 0]);
    s = set('t1', 't9'); go(s, 't1', 't9'); expect(scoreHand(s).map(x => x.ultimo)).toEqual([0, 20]);
  });
  it('pays nothing earlier or when switched off', () => {
    let s = set('t1 d2', 'd14 d3'); go(s, 't1', 'd14', 'd2', 'd3'); expect(s.ultimo).toBe(-1);
    s = set('t1', 'd14', '', { bagattoUltimo: false }); go(s, 't1', 'd14'); expect(s.ultimo).toBe(-1);
  });
});

describe('the match', () => {
  it("adds up like the page's worked example", () => {
    // hand 1: 10 trumps, raised to 12, 46 in the pack / a family, Bagatto ultimo, 45. Hand 2: gatti, 58 / three knights made four, 33
    expect([10 + 2 + 46, 10 + 20 + 45]).toEqual([58, 75]);
    const s = newMatch(DEFAULT_RULES, rng(5), 1);
    const fake = (mazzo: [number, number], m: [number, number], u: Seat | -1) => { s.phase = 'handOver'; s.piles = [[], []]; s.tricks = mazzo; s.melds = m; s.ultimo = u; finishHand(s); };
    fake([46, 45], [12, 10], 1); expect(s.totals).toEqual([58, 75]); expect(s.phase).toBe('handOver');
    startAgain(s); fake([58, 33], [10, 10], -1); expect(s.totals).toEqual([126, 118]); expect(s.phase).toBe('matchOver'); expect(matchWinner(s)).toBe(0);
  });
  it('gives a level match a decider', () => {
    const s = newMatch(DEFAULT_RULES, rng(6)); expect(() => extraHand(s, rng(1))).toThrow();
    s.phase = 'matchOver'; s.handNo = 2; s.totals = [100, 100]; expect(matchWinner(s)).toBe(-1); extraHand(s, rng(7)); expect(s.phase).toBe('play'); expect(s.handNo).toBe(3);
  });
});
const startAgain = (s: State) => dealFrom(s, Array.from({ length: 78 }, (_, i) => i));

describe('thousands of random hands', () => {
  it('always play out to 39 tricks, 91 points and one of each card', () => {
    const seen = { ultimo: 0, lostMatto: 0, trionfi: 0, gatti: 0, famiglia: 0, terno: 0, quaterno: 0 };
    for (let n = 0; n < 6000; n++) {
      const r = rng(n), rules = { ...DEFAULT_RULES, mustBeat: n % 3 === 0, mattoDebt: n % 5 !== 0 }, s = newMatch(rules, r), start: Seat = s.dealer;
      for (let h = 0; h < 2; h++) {
        expect(s.turn).toBe(1 - s.dealer);
        for (let guard = 0; s.phase === 'play'; guard++) {
          expect(guard).toBeLessThan(78);
          if (s.led < 0) for (const p of [0, 1] as Seat[]) for (let m = melds(s, p); m.length; m = melds(s, p)) { seen[m[0]!.kind]++; declare(s, p, m[0]!); }
          const ok = legalNow(s); expect(ok.length).toBeGreaterThan(0);
          const t = play(s, ok[Math.floor(r() * ok.length)]!);
          if (t?.paid === MATTO) seen.lostMatto++;
          if (t && !s.stock.length && s.led < 0) for (const p of [0, 1] as Seat[]) expect(s.open[p].every(c => s.hands[p].includes(c))).toBe(true);
        }
        const sc = scoreHand(s);
        expect(s.tricks[0] + s.tricks[1]).toBe(39); expect(sc[0].mazzo + sc[1].mazzo).toBe(91);
        expect([...s.piles[0], ...s.piles[1]].sort((a, b) => a - b)).toEqual(Array.from({ length: 78 }, (_, i) => i));
        if (rules.mattoDebt) expect(s.matto.settled).toBe(true);
        if (s.ultimo !== -1) seen.ultimo++;
        finishHand(s); if (h === 0) startHandAgain(s, r);
      }
      expect(s.phase).toBe('matchOver'); expect(s.dealer).toBe(start);
    }
    for (const [k, v] of Object.entries(seen)) expect(v, k).toBeGreaterThan(0);
    console.log(seen);
  }, 120_000);
  it('copies a game without sharing it', () => { const s = newMatch(DEFAULT_RULES, rng(9)), c = clone(s); play(c, legalNow(c)[0]!); expect(s.led).toBe(-1); expect(s.hands[s.turn]).toHaveLength(15); });
});
import { startHand as startHandAgain } from '../src/engine';
