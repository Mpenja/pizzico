// The computer players. They only ever use what a person in that seat could know.
import {
  type Card, type Seat, type State, BAGATTO, GIUDIZIO, MATTO, MONDO, declare, isTrump, legal, legalNow, melds, other, play, points, rank, scoreHand, secondWins, suitIx, trumpNo,
} from './engine';
import { solve } from './ending';

export type Level = 'easy' | 'hard';

/** A quick copy; structuredClone is too slow to use thousands of times. */
export function copy(s: State): State {
  const d = (x: State['declared'][0]) => ({ trionfi: x.trionfi, gatti: x.gatti, famiglia: x.famiglia.slice() as typeof x.famiglia, same: x.same.slice() as typeof x.same });
  return {
    ...s, stock: s.stock.slice(), hands: [s.hands[0].slice(), s.hands[1].slice()], open: [s.open[0].slice(), s.open[1].slice()],
    tricks: [s.tricks[0], s.tricks[1]], piles: [s.piles[0].slice(), s.piles[1].slice()], matto: { ...s.matto, since: s.matto.since.slice() },
    declared: [d(s.declared[0]), d(s.declared[1])], melds: [s.melds[0], s.melds[1]], totals: [s.totals[0], s.totals[1]],
  };
}

/** The cards this seat has not seen: they are in the stock or among the other hand's hidden cards. */
export function unseen(s: State, me: Seat): Card[] {
  const known = new Set<Card>([...s.hands[me], ...s.open[other(me)], ...s.piles[0], ...s.piles[1]]);
  if (s.led >= 0) known.add(s.led);
  const out: Card[] = [];
  for (let c = 0; c < 78; c++) if (!known.has(c)) out.push(c);
  return out;
}
/** One possible deal, as this seat sees it: the unseen cards are shuffled between the other hand and the stock. */
export function guess(s: State, me: Seat, rng: () => number): State {
  const g = copy(s), o = other(me), pool = unseen(s, me);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  const shown = s.open[o];
  g.hands[o] = [...shown, ...pool.splice(0, s.hands[o].length - shown.length)]; g.stock = pool;
  return g;
}

/** What it costs to let go of a card: strong trumps are worth keeping, plain cards are not. */
const KEEP = Array.from({ length: 78 }, (_, c) => (c === MATTO ? 1.6 : c === BAGATTO ? 1.5 : c === MONDO || c === GIUDIZIO ? 3 : isTrump(c) ? 0.5 + trumpNo(c) * 0.09 : rank(c) * 0.03));
const worth = (c: Card) => (c === MATTO ? 0 : points(c));

/** The best single answer to a led card, looking no further than this trick. */
function reply(hand: Card[], led: Card, must: boolean): [Card, number] {
  let b = -1, bv = -1e9;
  for (const c of legal(hand, led, must)) {
    const pot = 1 + worth(led) + worth(c), v = (secondWins(led, c) ? pot : -pot) - KEEP[c]!;
    if (v > bv) { bv = v; b = c; }
  }
  return [b, bv];
}
/** The quick player used to finish imagined deals: it answers well and leads what loses least. */
function brisk(s: State): Card {
  const p = s.turn, h = s.hands[p], must = s.rules.mustBeat;
  if (s.led >= 0) return reply(h, s.led, must)[0];
  let b = h[0]!, bv = -1e9;
  for (const c of h) {
    const r = reply(s.hands[other(p)], c, must)[0], pot = 1 + worth(c) + worth(r);
    const v = (secondWins(c, r) ? -pot : pot) - KEEP[c]! + KEEP[r]! * 0.6;
    if (v > bv) { bv = v; b = c; }
  }
  return b;
}
/** Declares everything there is. There is no reason to hold back: the points outweigh what the other side learns. */
export function declareAll(s: State, p: Seat) {
  const out = [];
  for (let m = melds(s, p); m.length; m = melds(s, p)) out.push(declare(s, p, m[0]!));
  return out;
}
const lead = (s: State, me: Seat) => { const sc = scoreHand(s); return sc[me].total - sc[other(me)].total; };

function finish(g: State, me: Seat): number {
  while (g.phase === 'play') {
    if (g.mayDeclare) { declareAll(g, 0); declareAll(g, 1); }
    play(g, brisk(g));
  }
  return lead(g, me);
}

/** Easy looks only at the current trick, and often misjudges it. */
function easy(s: State, rng: () => number): Card {
  const ok = legalNow(s); let b = ok[0]!, bv = -1e9;
  for (const c of ok) {
    let v: number;
    if (s.led >= 0) { const pot = 1 + worth(s.led) + worth(c); v = (secondWins(s.led, c) ? pot : -pot) - KEEP[c]!; }
    else v = isTrump(c) ? trumpNo(c) * 0.08 - 0.6 - (c === BAGATTO ? 4 : 0) : c === MATTO ? -1 : rank(c) === 14 ? 1.2 : -points(c) * 0.5 + rank(c) * 0.03;
    v += (rng() - 0.5) * 3;
    if (v > bv) { bv = v; b = c; }
  }
  return b;
}

/** Cards that amount to the same thing need only one try. */
function choices(s: State, me: Seat): Card[] {
  const ok = legalNow(s).sort((a, b) => a - b), mine = new Set(s.hands[me]), gone = new Set([...s.piles[0], ...s.piles[1]]);
  return ok.filter((c, i) => {
    const d = ok[i - 1];
    if (d === undefined || points(c) || points(d) || suitIx(c) !== suitIx(d) || c === GIUDIZIO || c === MATTO) return true;
    for (let k = d + 1; k < c; k++) if (!mine.has(k) && !gone.has(k)) return true;
    return false;
  });
}

export interface Judged { card: Card; /** Expected points ahead over the whole hand. */ value: number }
/** Every sensible card with what it seems to be worth, best first. Hints and reviews use this too. */
export function judge(s: State, rng: () => number = Math.random, ms = 500, max = 400): Judged[] {
  const me = s.turn, all = choices(s, me);
  if (all.length === 1) return [{ card: all[0]!, value: 0 }];
  const start = performance.now();
  if (!s.stock.length) {
    const g = guess(s, me, rng), r = solve(g, ms); // nothing is hidden any more, so the "guess" is certain
    if (r) return [{ card: r.card, value: r.value }];
  }
  const sum = new Map(all.map(c => [c, 0])), end = start + ms * (s.stock.length ? 1 : 1.4);
  let live = all, n = 0;
  while (n < max && (n < 6 || performance.now() < end)) {
    const g = guess(s, me, rng); n++;
    for (const c of live) { const t = copy(g); play(t, c); sum.set(c, sum.get(c)! + finish(t, me)); }
    if (live.length > 3 && n % 20 === 0) { // give the time to the cards still in the running
      const by = live.slice().sort((a, b) => sum.get(b)! - sum.get(a)!), top = sum.get(by[0]!)! / n;
      live = by.filter((c, i) => i < 3 || top - sum.get(c)! / n < 6);
      for (const c of all) if (!live.includes(c)) sum.set(c, Math.min(sum.get(c)!, -1e6));
    }
  }
  return live.map(c => ({ card: c, value: sum.get(c)! / n })).sort((a, b) => b.value - a.value);
}
export function choose(s: State, level: Level, rng: () => number = Math.random, ms = 500, max = 400): Card {
  return level === 'easy' ? easy(s, rng) : judge(s, rng, ms, max)[0]!.card;
}

export interface Compared { best: Card; /** How many points better the best card was, on average. */ loss: number; /** How sure that is: the margin of error. */ error: number; /** Worked out exactly, not estimated. */ exact: boolean }
/** Compares a card that was played with the best one, using only what the player could know then. `n` is how many deals to imagine. */
export function compare(s: State, played: Card, rng: () => number = Math.random, n = 40, ms = 1500): Compared {
  const me = s.turn, all = choices(s, me); if (!all.includes(played)) all.push(played);
  if (all.length === 1) return { best: played, loss: 0, error: 0, exact: true };
  if (!s.stock.length) {
    const g = guess(s, me, rng), r = solve(g, ms);
    if (r) {
      const t = copy(g); play(t, played); const gained = lead(t, me) - lead(g, me);
      const rest = t.phase === 'play' ? solve(t, ms) : { value: 0 };
      if (rest) { const v = gained + (t.phase === 'play' && t.turn !== me ? -rest.value : rest.value), loss = r.value - v; return { best: loss > 0 ? r.card : played, loss, error: 0, exact: true }; }
    }
  }
  const got = all.map(() => [] as number[]);
  for (let i = 0; i < n; i++) { const g = guess(s, me, rng); all.forEach((c, k) => { const t = copy(g); play(t, c); got[k]!.push(finish(t, me)); }); }
  const mean = got.map(l => l.reduce((a, b) => a + b, 0) / n), p = all.indexOf(played), b = mean.indexOf(Math.max(...mean));
  if (b === p) return { best: played, loss: 0, error: 0, exact: false };
  const d = got[b]!.map((x, i) => x - got[p]![i]!), m = mean[b]! - mean[p]!, sd = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1));
  return { best: all[b]!, loss: m, error: 2 * sd / Math.sqrt(n), exact: false };
}
