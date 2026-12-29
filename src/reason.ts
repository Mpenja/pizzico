// Why a hint suggests a card, in a few words. It uses only what the player can see.
import { type Card, type State, BAGATTO, GIUDIZIO, MATTO, MONDO, isTrump, legalNow, points, rank, secondWins, trumpNo } from './engine';
import { tr } from './lang';
import { pts } from './ui';
export function reason(s: State, c: Card): string {
  const ok = legalNow(s), n = points(c), led = s.led;
  if (ok.length === 1) return tr('It’s the only card you can play.', 'È l’unica carta che puoi giocare.');
  if (led >= 0) {
    if (c === MATTO) return ok.some(x => x !== MATTO && points(x) >= 2) ? tr('It keeps your better cards out of this trick.', 'Tiene le tue carte migliori fuori da questa presa.') : tr('It lets the trick go and costs little.', 'Lascia andare la presa e costa poco.');
    const wins = ok.filter(x => secondWins(led, x)), pot = 1 + (led === MATTO ? 0 : points(led)) + n;
    if (secondWins(led, c)) {
      if (led === MATTO) return n ? tr(`You win anyway, so bring home its ${pts(n)}.`, `Vinci comunque: porta a casa i suoi ${n} punti.`.replace('i suoi 1 punti', 'il suo punto')) : tr('You win this trick whatever you play.', 'Vinci la presa con qualunque carta.');
      return `${tr('It wins', 'Vince')} ${pts(pot)}${wins.every(x => x === c || cost(x) >= cost(c)) && wins.length > 1 ? tr(' and spends the least', ' e ti costa meno delle altre') : ''}.`;
    }
    if (!wins.length) return n ? tr('You can’t win, and this loses the least overall.', 'Non puoi vincere, e così nel complesso perdi meno.') : tr('You can’t win, so give away nothing.', 'Non puoi vincere, quindi non regalare niente.');
    return tr('Winning would use up a better card.', 'Per vincere sprecheresti una carta migliore.');
  }
  if (c === MATTO) return tr('A quiet lead that keeps your other cards back.', 'Un attacco tranquillo, che risparmia le altre carte.');
  if (!s.stock.length) return tr('Worked out from every card that is left.', 'Calcolato su tutte le carte rimaste.');
  if (c === GIUDIZIO) return tr('Nothing can beat it.', 'Non la batte nessuno.');
  if (c === MONDO) return tr('Only Judgment can beat it.', 'La batte solo il Giudizio.');
  if (c === BAGATTO) return tr('It may be the best chance to use it.', 'Può essere l’occasione migliore per usarlo.');
  if (isTrump(c)) return trumpNo(c) >= 15 ? tr('Few trumps can beat it.', 'Pochi trionfi possono batterlo.') : tr('It makes the computer spend a trump.', 'Costringe il computer a spendere un trionfo.');
  if (rank(c) === 14) return tr('No card of its suit can beat it.', 'Nessuna carta del suo seme può batterlo.');
  return n ? tr('It has a fair chance of coming home.', 'Ha buone probabilità di tornare a casa.') : tr('You lose little if the computer wins it.', 'Perdi poco, se il computer la prende.');
}
const cost = (c: Card) => (isTrump(c) ? 20 + trumpNo(c) : rank(c));
