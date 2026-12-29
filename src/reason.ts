// Why a hint suggests a card, in a few words. It uses only what the player can see.
import { type Card, type State, BAGATTO, GIUDIZIO, MATTO, MONDO, isTrump, legalNow, points, rank, secondWins, trumpNo } from './engine';
export function reason(s: State, c: Card): string {
  const ok = legalNow(s), n = points(c), led = s.led;
  if (ok.length === 1) return 'It’s the only card you can play.';
  if (led >= 0) {
    if (c === MATTO) return ok.some(x => x !== MATTO && points(x) >= 2) ? 'It keeps your better cards out of this trick.' : 'It lets the trick go and costs little.';
    const wins = ok.filter(x => secondWins(led, x)), pot = 1 + (led === MATTO ? 0 : points(led)) + n;
    if (secondWins(led, c)) {
      if (led === MATTO) return n ? `You win anyway, so bring home its ${n} points.`.replace('1 points', '1 point') : 'You win this trick whatever you play.';
      return `It wins ${pot} point${pot === 1 ? '' : 's'}${wins.every(x => x === c || cost(x) >= cost(c)) && wins.length > 1 ? ' and spends the least' : ''}.`;
    }
    if (!wins.length) return n ? 'You can’t win, and this loses the least overall.' : 'You can’t win, so give away nothing.';
    return 'Winning would use up a better card.';
  }
  if (c === MATTO) return 'A quiet lead that keeps your other cards back.';
  if (!s.stock.length) return 'Worked out from every card that is left.';
  if (c === GIUDIZIO) return 'Nothing can beat it.';
  if (c === MONDO) return 'Only Judgment can beat it.';
  if (c === BAGATTO) return 'It may be the best chance to use it.';
  if (isTrump(c)) return trumpNo(c) >= 15 ? 'Few trumps can beat it.' : 'It makes the computer spend a trump.';
  if (rank(c) === 14) return 'No card of its suit can beat it.';
  return n ? 'It has a fair chance of coming home.' : 'You lose little if the computer wins it.';
}
const cost = (c: Card) => (isTrump(c) ? 20 + trumpNo(c) : rank(c));
