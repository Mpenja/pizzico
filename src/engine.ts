// The rules of tarocchi a pizzico (sbiro.eu). No drawing here: every function takes a state and reads or changes it.

/** 0-55 are the suits (suit * 14 + rank - 1), 56-76 the trumps 1-21, 77 the Matto. Suits: coins, cups, swords, batons. */
export type Card = number;
export type Seat = 0 | 1;
export const SUITS = 'dcsb';
export const MATTO = 77, BAGATTO = 56, GIUDIZIO = 75, MONDO = 76;
export const isTrump = (c: Card) => c >= 56 && c <= 76;
export const trumpNo = (c: Card) => c - 55;
export const suitIx = (c: Card) => (c < 56 ? Math.floor(c / 14) : -1);
export const rank = (c: Card) => (c < 56 ? (c % 14) + 1 : 0); // 11 jack, 12 knight, 13 queen, 14 king
export const cardId = (c: Card) => (c === MATTO ? 't0' : isTrump(c) ? `t${trumpNo(c)}` : `${SUITS[suitIx(c)]}${rank(c)}`);
export const card = (id: string): Card => {
  const n = Number(id.slice(1));
  return id[0] === 't' ? (n ? 55 + n : MATTO) : SUITS.indexOf(id[0]!) * 14 + n - 1;
};
export const points = (c: Card) => (c === MATTO || c === BAGATTO || c === MONDO ? 4 : c < 56 ? Math.max(0, rank(c) - 10) : 0);
export const other = (p: Seat): Seat => (p ? 0 : 1);

export interface Rules {
  hands: number;
  /** 20 points for winning the last trick when the Bagatto is in it. */ bagattoUltimo: boolean;
  /** Whoever plays the Matto owes a card for it. */ mattoDebt: boolean;
  gatti: boolean; terno: boolean;
  /** You must beat a led trump if you can. */ mustBeat: boolean;
}
export const DEFAULT_RULES: Rules = { hands: 2, bagattoUltimo: true, mattoDebt: true, gatti: true, terno: true, mustBeat: false };

/** What a player has declared so far: trumps counted, and 0, 3 or 4 for each of jacks, knights, queens, kings. */
export interface Declared { trionfi: number; gatti: boolean; famiglia: [boolean, boolean, boolean, boolean]; same: [number, number, number, number] }
export type Meld =
  | { kind: 'trionfi' | 'gatti'; cards: Card[]; gain: number }
  | { kind: 'famiglia'; suit: number; cards: Card[]; gain: number }
  | { kind: 'terno' | 'quaterno'; rank: number; cards: Card[]; gain: number };

export interface State {
  rules: Rules; dealer: Seat; turn: Seat;
  stock: Card[]; hands: [Card[], Card[]];
  /** Cards still in a hand that the other player has been shown. */ open: [Card[], Card[]];
  led: Card; leader: Seat;                 // led is -1 between tricks
  tricks: [number, number]; piles: [Card[], Card[]];
  /** Who played the Matto (-1 nobody), and what they have won since, to pay for it with. */
  matto: { by: Seat | -1; settled: boolean; since: Card[] };
  declared: [Declared, Declared]; melds: [number, number];
  /** Open before the first card and after a draw, until the next card is led. */ mayDeclare: boolean;
  ultimo: Seat | -1;
  handNo: number; totals: [number, number];
  phase: 'play' | 'handOver' | 'matchOver';
}

const nothing = (): Declared => ({ trionfi: 0, gatti: false, famiglia: [false, false, false, false], same: [0, 0, 0, 0] });

export function newMatch(rules: Rules, rng: () => number, dealer: Seat = rng() < 0.5 ? 0 : 1): State {
  const s: State = {
    rules: { ...rules }, dealer, turn: 0, stock: [], hands: [[], []], open: [[], []], led: -1, leader: 0, tricks: [0, 0], piles: [[], []],
    matto: { by: -1, settled: false, since: [] }, declared: [nothing(), nothing()], melds: [0, 0], mayDeclare: true, ultimo: -1, handNo: 0, totals: [0, 0], phase: 'play',
  };
  startHand(s, rng);
  return s;
}
export function startHand(s: State, rng: () => number) {
  const d = Array.from({ length: 78 }, (_, i) => i);
  for (let i = 77; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j]!, d[i]!]; }
  dealFrom(s, d);
}
/** Deals a hand from a given order of the pack: 15 to the non-dealer, 15 to the dealer, the rest is the stock, drawn from the front. */
export function dealFrom(s: State, deck: Card[]) {
  const first = other(s.dealer), d = deck.slice();
  s.hands = [[], []]; s.hands[first] = d.splice(0, 15); s.hands[s.dealer] = d.splice(0, 15); s.stock = d;
  s.open = [[], []]; s.led = -1; s.leader = s.turn = first; s.tricks = [0, 0]; s.piles = [[], []];
  s.matto = { by: -1, settled: false, since: [] }; s.declared = [nothing(), nothing()]; s.melds = [0, 0];
  s.mayDeclare = true; s.ultimo = -1; s.handNo++; s.phase = 'play';
}

/** Judgment (20) beats the World (21); otherwise the higher number wins. */
const power = (c: Card) => (c === GIUDIZIO ? 100 : trumpNo(c));
/** Does the second card take the trick from the card that was led? */
export function secondWins(led: Card, c: Card): boolean {
  if (led === MATTO) return true;
  if (c === MATTO) return false;
  if (isTrump(c)) return !isTrump(led) || power(c) > power(led);
  return !isTrump(led) && suitIx(c) === suitIx(led) && rank(c) > rank(led);
}
export function legal(hand: Card[], led: Card, mustBeat = false): Card[] {
  if (led < 0 || led === MATTO) return hand.slice();
  const trumps = hand.filter(isTrump), fool = hand.filter(c => c === MATTO);
  if (!isTrump(led)) {
    const suit = hand.filter(c => suitIx(c) === suitIx(led));
    if (suit.length) return [...suit, ...fool];
  } else if (mustBeat) {
    const over = trumps.filter(c => power(c) > power(led));
    if (over.length) return [...over, ...fool];
  }
  return trumps.length ? [...trumps, ...fool] : hand.slice();
}
export const legalNow = (s: State) => legal(s.hands[s.turn], s.led, s.rules.mustBeat);

/** Everything this player could declare now, with the points it would add. */
export function melds(s: State, p: Seat): Meld[] {
  if (!s.mayDeclare || s.phase !== 'play') return [];
  const h = s.hands[p], d = s.declared[p], out: Meld[] = [];
  const trumps = h.filter(isTrump);
  if (trumps.length >= 10 && trumps.length > d.trionfi) out.push({ kind: 'trionfi', cards: trumps, gain: trumps.length - d.trionfi });
  if (s.rules.gatti && !d.gatti && [MATTO, BAGATTO, MONDO].every(c => h.includes(c))) out.push({ kind: 'gatti', cards: [MATTO, BAGATTO, MONDO], gain: 10 });
  for (let i = 0; i < 4; i++) {
    const cards = h.filter(c => suitIx(c) === i && rank(c) > 10);
    if (cards.length === 4 && !d.famiglia[i]) out.push({ kind: 'famiglia', suit: i, cards, gain: 10 });
  }
  for (let i = 0; i < 4; i++) {
    const cards = h.filter(c => rank(c) === 11 + i), had = d.same[i]!;
    if (cards.length === 4 && had < 4) out.push({ kind: 'quaterno', rank: 11 + i, cards, gain: had ? 5 : 10 });
    else if (cards.length === 3 && !had && s.rules.terno) out.push({ kind: 'terno', rank: 11 + i, cards, gain: 5 });
  }
  return out;
}
/** Declares one of melds(): the cards are shown and the points are scored. */
export function declare(s: State, p: Seat, m: Meld) {
  const real = melds(s, p).find(x => x.kind === m.kind && x.cards.join() === m.cards.join());
  if (!real) throw new Error('nothing to declare');
  const d = s.declared[p];
  if (real.kind === 'trionfi') d.trionfi = real.cards.length;
  else if (real.kind === 'gatti') d.gatti = true;
  else if ('suit' in real) d.famiglia[real.suit] = true;
  else if ('rank' in real) d.same[real.rank - 11] = real.cards.length;
  s.melds[p] += real.gain;
  for (const c of real.cards) if (!s.open[p].includes(c)) s.open[p].push(c);
  return real;
}

export interface Trick { winner: Seat; cards: [Card, Card]; drew: [Card, Card] | null; paid: Card; last: boolean }
/** Plays a card for the player whose turn it is. Returns the finished trick, or null when the other player still has to answer. */
export function play(s: State, c: Card): Trick | null {
  if (s.phase !== 'play' || !legalNow(s).includes(c)) throw new Error('illegal card');
  const p = s.turn;
  s.hands[p].splice(s.hands[p].indexOf(c), 1); s.open[p] = s.open[p].filter(x => x !== c);
  s.mayDeclare = false;
  if (s.led < 0) { s.led = c; s.leader = p; s.turn = other(p); return null; }

  const led = s.led, w: Seat = secondWins(led, c) ? p : s.leader, last = !s.hands[0].length && !s.hands[1].length;
  const won = [led, c].filter(x => x !== MATTO);
  s.tricks[w]++; s.piles[w].push(...won);
  if (s.matto.by === w && !s.matto.settled) s.matto.since.push(...won);
  if (led === MATTO || c === MATTO) {
    const by = led === MATTO ? s.leader : p;
    s.matto = { by, settled: !s.rules.mattoDebt, since: [] }; s.piles[by].push(MATTO);
  }
  const paid = payForMatto(s, last);
  if (last && s.rules.bagattoUltimo && won.includes(BAGATTO)) s.ultimo = w;

  const r: Trick = { winner: w, cards: [led, c], drew: null, paid, last };
  s.led = -1; s.leader = s.turn = w;
  if (s.stock.length) {
    const a = s.stock.shift()!, b = s.stock.shift()!, l = other(w);
    s.hands[w].push(a); s.open[w].push(a); s.hands[l].push(b); s.open[l].push(b);
    r.drew = [a, b]; s.mayDeclare = true;
  }
  if (last) s.phase = 'handOver';
  return r;
}
/** Pays with a worthless card as soon as there is one; at the end with the cheapest card won since, or else with the Matto itself. */
function payForMatto(s: State, last: boolean): Card {
  const m = s.matto;
  if (m.by === -1 || m.settled) return -1;
  let pay = -1;
  for (const c of m.since) if (pay < 0 || points(c) < points(pay)) pay = c;
  if (pay < 0 ? !last : points(pay) > 0 && !last) return -1;
  if (pay < 0) pay = MATTO;
  s.piles[m.by] = s.piles[m.by].filter(c => c !== pay); s.piles[other(m.by)].push(pay);
  m.settled = true;
  return pay;
}

export interface HandScore { tricks: number; cards: number; mazzo: number; melds: number; ultimo: number; total: number }
export function scoreHand(s: State): [HandScore, HandScore] {
  const one = (p: Seat): HandScore => {
    const cards = s.piles[p].reduce((a, c) => a + points(c), 0), mazzo = s.tricks[p] + cards, ultimo = s.ultimo === p ? 20 : 0;
    return { tricks: s.tricks[p], cards, mazzo, melds: s.melds[p], ultimo, total: mazzo + s.melds[p] + ultimo };
  };
  return [one(0), one(1)];
}
/** Adds a finished hand to the match and passes the deal. The match may end level: extraHand() then plays a decider. */
export function finishHand(s: State) {
  if (s.phase !== 'handOver') throw new Error('the hand is not over');
  const sc = scoreHand(s);
  s.totals[0] += sc[0].total; s.totals[1] += sc[1].total; s.dealer = other(s.dealer);
  if (s.handNo >= s.rules.hands) s.phase = 'matchOver';
  return sc;
}
export const matchWinner = (s: State): Seat | -1 => (s.totals[0] === s.totals[1] ? -1 : s.totals[0] > s.totals[1] ? 0 : 1);
export function extraHand(s: State, rng: () => number) {
  if (s.phase !== 'matchOver' || matchWinner(s) !== -1) throw new Error('only a level match gets a decider');
  startHand(s, rng);
}
export const clone = (s: State): State => structuredClone(s);
