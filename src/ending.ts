// The last 15 tricks. Every drawn card was shown, so both hands are known and the best line can be searched for exactly.
import { type Card, type Seat, type State, BAGATTO, GIUDIZIO, MATTO, isTrump, points, rank, suitIx, trumpNo } from './engine';

export interface Solved { card: Card; /** What the rest of the hand is worth to the player to move, less what it is worth to the other. */ value: number; nodes: number }
class OutOfTime extends Error {}

/**
 * Searches the whole ending. Both hands in `s` must be the real ones as the player to move can deduce them.
 * Returns the best card, or null if `ms` runs out first.
 */
export function solve(s: State, ms = 700): Solved | null {
  const cards = [...s.hands[0], ...s.hands[1], ...(s.led >= 0 ? [s.led] : [])];
  // group by suit (trumps 4, Matto 5), low to high, so that neighbours in a suit are neighbours here
  const suit = (c: Card) => (c === MATTO ? 5 : isTrump(c) ? 4 : suitIx(c));
  const pow = (c: Card) => (c === GIUDIZIO ? 100 : isTrump(c) ? trumpNo(c) : rank(c));
  cards.sort((a, b) => suit(a) - suit(b) || pow(a) - pow(b));
  const n = cards.length;
  if (n > 30) return null;
  const S = cards.map(suit), V = cards.map(points), suitMask = [0, 0, 0, 0, 0, 0];
  cards.forEach((_, i) => (suitMask[S[i]!]! |= 1 << i));
  const own: [number, number] = [0, 0];
  cards.forEach((c, i) => { if (s.hands[0].includes(c)) own[0] |= 1 << i; else if (s.hands[1].includes(c)) own[1] |= 1 << i; });
  const bagatto = s.rules.bagattoUltimo ? cards.indexOf(BAGATTO) : -1, { mustBeat, mattoDebt } = s.rules;
  const end = performance.now() + ms; let nodes = 0;

  // the Matto's debt: 0 none; otherwise 1 + 5 * who + the cheapest card won since (0 = nothing yet)
  let debt0 = 0;
  if (s.matto.by !== -1 && !s.matto.settled) debt0 = 1 + 5 * s.matto.by + s.matto.since.reduce((a, c) => Math.min(a || 9, points(c)), 0);

  const lo = new Map<number, number>(), hi = new Map<number, number>();
  const follow = (h: number, led: number): number => {
    if (S[led] === 5) return h;
    const fool = h & suitMask[5]!, trumps = h & suitMask[4]!;
    if (S[led] !== 4) { const same = h & suitMask[S[led]!]!; if (same) return same | fool; }
    else if (mustBeat) { const over = trumps & ~((2 << led) - 1); if (over) return over | fool; }
    return trumps ? trumps | fool : h;
  };
  const beats = (led: number, c: number) => (S[led] === 5 ? true : S[c] === 5 ? false : S[c] === 4 ? S[led] !== 4 || c > led : S[c] === S[led] && c > led);
  /** Drops cards that do the same as a neighbour: same suit, same points and nothing of the other side's in between. */
  const distinct = (moves: number, theirs: number): number[] => {
    const out: number[] = []; let prev = -1;
    for (let m = moves; m; m &= m - 1) {
      const i = 31 - Math.clz32(m & -m);
      if (prev >= 0 && prev !== bagatto && S[i] === S[prev] && V[i] === V[prev]) {
        const between = ((1 << i) - 1) & ~((2 << prev) - 1);
        if (!(between & theirs)) { prev = i; continue; }
      }
      out.push(i); prev = i;
    }
    return out;
  };

  /** Finishes a trick: seat 0's gain from it, then the rest. */
  const settle = (h0: number, h1: number, leader: number, led: number, c: number, debt: number, a: number, b: number): number => {
    const second = 1 - leader, w = beats(led, c) ? second : leader, sign = w ? -1 : 1, last = !(h0 | h1);
    let g = 0;
    const foolBy = S[led] === 5 ? leader : S[c] === 5 ? second : -1;
    g += sign * (1 + (S[led] === 5 ? 0 : V[led]!) + (S[c] === 5 ? 0 : V[c]!));
    if (debt && (debt - 1 >= 5 ? 1 : 0) === w) {
      const had = (debt - 1) % 5, got = Math.min(V[led]!, V[c]!); // neither is the Matto: that one has been played
      if (!got) debt = 0; else if (!had || got < had) debt = 1 + 5 * w + got;
    }
    if (foolBy >= 0) { g += foolBy ? -4 : 4; debt = mattoDebt ? 1 + 5 * foolBy : 0; }
    if (last) {
      if (bagatto >= 0 && (led === bagatto || c === bagatto)) g += sign * 20;
      if (debt) { const by = debt - 1 >= 5 ? 1 : 0, pay = (debt - 1) % 5 || 4; g += (by ? 1 : -1) * 2 * pay; }
      return g;
    }
    return g + lead(h0, h1, w, debt, a - g, b - g);
  };
  /** Best result for seat 0 from here, within the window a..b. */
  const lead = (h0: number, h1: number, p: number, debt: number, a: number, b: number): number => {
    if ((++nodes & 1023) === 0 && performance.now() > end) throw new OutOfTime();
    const key = ((h0 | h1) >>> 0) + (p + 2 * debt) * 1073741824;
    const L = lo.get(key), U = hi.get(key);
    if (L !== undefined) { if (L >= b) return L; if (L > a) a = L; }
    if (U !== undefined) { if (U <= a) return U; if (U < b) b = U; }
    if (L !== undefined && L === U) return L;
    const a0 = a, b0 = b, mine = p ? h1 : h0, theirs = p ? h0 : h1;
    let best = p ? 1e9 : -1e9;
    const ms_ = distinct(mine, theirs);
    const score = (i: number) => { // likely good leads first: winners with points, then cheap cards
      const f = follow(theirs, i); if (S[i] === 5) return -3;
      const beaten = S[i] === 4 ? f & suitMask[4]! & ~((2 << i) - 1) : (f & suitMask[S[i]!]! & ~((2 << i) - 1)) | (f & suitMask[4]!);
      return beaten ? -V[i]! - (S[i] === 4 ? 1 : 0) : 2 + V[i]!;
    };
    if (ms_.length > 1) { const q = new Map(ms_.map(i => [i, score(i)])); ms_.sort((x, y) => q.get(y)! - q.get(x)!); }
    for (const i of ms_) {
      const v = answer(p ? h0 : h0 & ~(1 << i), p ? h1 & ~(1 << i) : h1, p, i, debt, a, b);
      if (p ? v < best : v > best) best = v;
      if (p) { if (best < b) b = best; } else if (best > a) a = best;
      if (a >= b) break;
    }
    if (best > a0) lo.set(key, Math.max(L ?? -1e9, best));
    if (best < b0) hi.set(key, Math.min(U ?? 1e9, best));
    return best;
  };
  const answers = (mine: number, theirs: number, led: number): number[] => {
    const l = distinct(follow(mine, led), theirs | (1 << led));
    // cheapest winner first, then the losers with the fewest points
    return l.sort((x, y) => { const bx = beats(led, x), by = beats(led, y); return bx !== by ? (bx ? -1 : 1) : bx ? V[y]! - V[x]! || x - y : V[x]! - V[y]! || x - y; });
  };
  const answer = (h0: number, h1: number, leader: number, led: number, debt: number, a: number, b: number): number => {
    const q = 1 - leader, mine = q ? h1 : h0, theirs = q ? h0 : h1;
    let best = q ? 1e9 : -1e9;
    for (const c of answers(mine, theirs, led)) {
      const v = settle(q ? h0 : h0 & ~(1 << c), q ? h1 & ~(1 << c) : h1, leader, led, c, debt, a, b);
      if (q ? v < best : v > best) best = v;
      if (q) { if (best < b) b = best; } else if (best > a) a = best;
      if (a >= b) break;
    }
    return best;
  };

  const p = s.turn as Seat, sg = p ? -1 : 1, theirs = own[p ? 0 : 1];
  const led = s.led >= 0 ? cards.indexOf(s.led) : -1;
  let card = -1, best = -1e9;
  try {
    for (const i of led >= 0 ? answers(own[p], theirs, led) : distinct(own[p], theirs)) {
      const h0 = p ? own[0] : own[0] & ~(1 << i), h1 = p ? own[1] & ~(1 << i) : own[1];
      const f = (a: number, b: number) => (led >= 0 ? settle(h0, h1, s.leader, led, i, debt0, a, b) : answer(h0, h1, p, i, debt0, a, b));
      const v = sg * (p ? f(-1e6, -best) : f(best, 1e6));
      if (v > best) { best = v; card = i; }
    }
  } catch (e) { if (e instanceof OutOfTime) return null; throw e; }
  return { card: cards[card]!, value: best, nodes };
}
