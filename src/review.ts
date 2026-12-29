// Looking back over a finished hand: the card that cost the most, and one thing to try next time.
import { tr } from './lang';
import { compare } from './ai';
import { type Card, type Rules, type Seat, type State, MATTO, dealFrom, declare, isTrump, legalNow, melds, newMatch, play, points, secondWins, trumpNo } from './engine';

/** Everything needed to play a hand again exactly as it went. */
export interface Log { rules: Rules; dealer: Seat; deck: Card[]; acts: (Card | { by: Seat; kind: string; cards: Card[] })[] }
export function begin(s: State): Log {
  const first: Seat = s.dealer ? 0 : 1; return { rules: { ...s.rules }, dealer: s.dealer, deck: [...s.hands[first], ...s.hands[s.dealer], ...s.stock], acts: [] };
}
/** Plays the hand again, stopping before each act. */
export function* replay(log: Log): Generator<{ s: State; act: Log['acts'][number] }, State> {
  const s = newMatch(log.rules, () => 0, log.dealer); dealFrom(s, log.deck);
  for (const act of log.acts) {
    yield { s, act };
    if (typeof act === 'number') play(s, act); else { const m = melds(s, act.by).find(x => x.kind === act.kind && x.cards.join() === act.cards.join()); if (!m) throw new Error('the log does not fit the rules'); declare(s, act.by, m); }
  }
  return s;
}

export type Lesson = 'declare' | 'matto' | 'cheap' | 'trump' | 'win' | 'lead' | 'last' | 'none';
export interface Review {
  /** Which trick, counted from 1. */ trick: number; led: Card; played: Card; best: Card; loss: number; exact: boolean; lesson: Lesson;
  /** A combination that was never shown, instead of a card. */ missed: Card[] | null;
  /** The best trick you won, when nothing went wrong. */ proud: { trick: number; cards: [Card, Card]; worth: number } | null;
  /** How many of your choices were as good as the best. */ good: number; of: number;
}
/** What kind of slip it was, to choose the advice. */
export function lessonOf(s: State, played: Card, best: Card): Lesson {
  if (!s.stock.length) return 'last';
  if (best === MATTO || played === MATTO) return 'matto';
  if (s.led < 0) return 'lead';
  const pw = secondWins(s.led, played), bw = secondWins(s.led, best);
  if (!pw && !bw) return points(played) > points(best) ? 'cheap' : 'none';
  if (!pw && bw) return 'win';
  if (pw && isTrump(played) && (!bw || !isTrump(best) || trumpNo(best) < trumpNo(played))) return 'trump';
  return 'none';
}
const WORTH_SAYING = 3; // points; less than that is noise

export function review(log: Log, me: Seat, rng: () => number = Math.random, progress: (part: number) => void = () => {}, quick = 14, close = 120): Review {
  const spots: { s: State; played: Card; trick: number }[] = []; let proud: Review['proud'] = null; const held = new Map<string, { cards: Card[]; gain: number; trick: number }>();
  const it = replay(log);
  for (let x = it.next(); !x.done; x = it.next()) {
    const { s, act } = x.value, trick = s.tricks[0] + s.tricks[1] + 1;
    if (typeof act !== 'number') { if (act.by === me) for (const [k, m] of held) if (m.cards.every(c => act.cards.includes(c)) || k.startsWith(act.kind)) held.delete(k); continue; }
    if (s.led < 0) for (const m of melds(s, me)) held.set(m.kind + ('suit' in m ? m.suit : 'rank' in m ? m.rank : ''), { cards: m.cards, gain: m.gain, trick });
    if (s.led >= 0) { const w = secondWins(s.led, act) ? s.turn : s.leader, worth = 1 + [s.led, act].reduce((a, c) => a + (c === MATTO ? 0 : points(c)), 0); if (w === me && worth > (proud?.worth ?? 1)) proud = { trick, cards: [s.led, act], worth }; }
    if (s.turn === me && legalNow(s).length > 1) spots.push({ s: structuredClone(s), played: act, trick });
  }
  // a first look at every choice, then a closer one at those that seemed to matter
  const first = spots.map((p, i) => { const r = compare(p.s, p.played, rng, quick); progress((i + 1) / spots.length * 0.75); return { ...p, r }; });
  const worst = first.filter(p => p.r.loss >= 1.5).sort((a, b) => b.r.loss - a.r.loss).slice(0, 5).map((p, i, l) => { const r = p.r.exact ? p.r : compare(p.s, p.played, rng, close); progress(0.75 + (i + 1) / l.length * 0.25); return { ...p, r }; })
    .filter(p => p.r.loss >= WORTH_SAYING && p.r.loss > p.r.error).sort((a, b) => b.r.loss - a.r.loss)[0];
  progress(1);
  const base = { good: first.filter(p => p.r.loss < 1.5).length, of: first.length, proud, missed: null }, meld = [...held.values()].sort((a, b) => b.gain - a.gain)[0];
  // playing a card of a combination that was never shown is the same slip, and the forgotten declaration is the better thing to learn from
  if (meld && meld.gain >= WORTH_SAYING && (!worst || meld.cards.includes(worst.played) || meld.gain >= worst.r.loss * 0.7)) return { ...base, trick: meld.trick, led: -1, played: -1, best: -1, loss: meld.gain, exact: true, lesson: 'declare', missed: meld.cards };
  if (!worst) return { ...base, trick: 0, led: -1, played: -1, best: -1, loss: 0, exact: false, lesson: 'none' };
  return { ...base, trick: worst.trick, led: worst.s.led, played: worst.played, best: worst.r.best, loss: worst.r.loss, exact: worst.r.exact, lesson: lessonOf(worst.s, worst.played, worst.r.best) };
}
export const ADVICE: Record<Lesson, string> = {
  declare: tr('Watch for the gold ribbon, and declare as soon as you can. Once you play one of the cards, the chance is gone.', 'Guarda la fascia dorata e dichiara appena puoi. Se giochi una di quelle carte, l’occasione è persa.'),
  matto: tr('Think of the Matto as a way to dodge one bad trick. The best time is when a strong card is led and you would have to give up something good.', 'Il Matto serve a schivare una brutta presa. Il momento migliore è quando il computer attacca forte e dovresti cedere una carta buona.'),
  cheap: tr('When you can’t win a trick, let go of your cheapest card. Queens, knights and jacks are points for the other side.', 'Quando non puoi vincere una presa, lascia la carta che vale meno. Regine, cavalli e fanti sono punti per l’avversario.'),
  trump: tr('Win with the lowest card that does the job, and keep your high trumps for tricks with kings and queens in them.', 'Vinci con la carta più bassa che basta, e tieni i trionfi alti per le prese con re e regine.'),
  win: tr('Before you let a trick go, count what’s in it. Winning also means you draw first and lead next.', 'Prima di lasciar andare una presa, conta che cosa c’è dentro. Chi vince, poi, pesca per primo e attacca.'),
  lead: tr('Before you lead, ask what could beat your card and whether the computer has shown it. Low plain cards are the safest way out.', 'Prima di attaccare, chiediti che cosa può battere la tua carta e se il computer l’ha già mostrato. Le carte basse di seme sono le più sicure.'),
  last: tr('When the stock is empty, tap the eye at the top. Every card you haven’t seen is in the computer’s hand, so you can plan each trick.', 'Quando il pozzo è vuoto, tocca l’occhio in alto. Ogni carta che non hai visto è in mano al computer, quindi puoi studiare ogni presa.'),
  none: tr('Hints use the same thinking. When you aren’t sure, tap one and see if it agrees with you.', 'Il pulsante Aiuto ragiona allo stesso modo. Quando hai un dubbio, toccalo e guarda se la pensa come te.'),
};
