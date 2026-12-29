// Small helpers for names and elements, shared by the screens.
import { type Card, type Meld, MATTO, isTrump, rank, suitIx, trumpNo } from './engine';
import { tr } from './lang';

export const TRUMPS = tr(['Bagatto', 'Popess', 'Empress', 'Emperor', 'Pope', 'Lovers', 'Chariot', 'Justice', 'Hermit', 'Wheel of Fortune', 'Strength', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Stars', 'Moon', 'Sun', 'Judgment', 'World'],
  ['il Bagatto', 'la Papessa', 'l’Imperatrice', 'l’Imperatore', 'il Papa', 'gli Amanti', 'la Carrozza', 'la Giustizia', 'l’Eremita', 'la Ruota di Fortuna', 'la Forza', 'l’Appeso', 'la Morte', 'la Temperanza', 'il Diavolo', 'la Torre', 'le Stelle', 'la Luna', 'il Sole', 'il Giudizio', 'il Mondo']);
export const RANKS = tr(['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'knight', 'queen', 'king'], ['asso', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'fante', 'cavallo', 'regina', 're']), SUIT = tr(['coins', 'cups', 'swords', 'batons'], ['denari', 'coppe', 'spade', 'bastoni']);
/** A card of the suit, for "Follow with ...". In Italian one answers "to" a suit. */
export const ONE = tr(['a coin', 'a cup', 'a sword', 'a baton'], SUIT);
/** Jacks, knights, queens and kings. */
export const COURTS = tr(['jacks', 'knights', 'queens', 'kings'], ['fanti', 'cavalli', 'regine', 're']);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const nameOf = (c: Card) => (c === MATTO ? 'Matto' : isTrump(c) ? `${trumpNo(c)}, ${TRUMPS[trumpNo(c) - 1]}` : `${cap(RANKS[rank(c) - 1]!)} ${tr('of', 'di')} ${SUIT[suitIx(c)]}`);
/** For the middle of a sentence. */
export const the = (c: Card) => (c === MATTO ? tr('the Matto', 'il Matto') : isTrump(c) ? tr(`trump ${trumpNo(c)}`, `il trionfo ${trumpNo(c)}`) : tr(`the ${RANKS[rank(c) - 1]} of ${SUIT[suitIx(c)]}`, `${rank(c) === 1 || rank(c) === 8 ? 'l’' : rank(c) === 13 ? 'la ' : 'il '}${RANKS[rank(c) - 1]} di ${SUIT[suitIx(c)]}`));
/** The letters on the tabs. sbiro.eu writes J, C, Q and K in Italian: C is the cavallo. */
export const tabOf = (c: Card) => (c === MATTO ? 'M' : isTrump(c) ? String(trumpNo(c)) : ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', tr('N', 'C'), 'Q', 'K'][rank(c) - 1]!);
export const pts = (n: number) => tr(`${n} point${n === 1 ? '' : 's'}`, `${n} punt${n === 1 ? 'o' : 'i'}`);
export const meldName = (m: Meld) => { const n = m.cards.length, court = COURTS[((m as { rank?: number }).rank ?? 11) - 11]; return m.kind === 'trionfi' ? tr(`${n} trumps`, `${n} trionfi`) : m.kind === 'gatti' ? 'Gatti' : 'suit' in m ? `${tr('Family of', 'Famiglia di')} ${SUIT[m.suit]}` : m.kind === 'terno' ? `${tr('Three', 'Terno di')} ${court}` : `${tr('Four', 'Quaterno di')} ${court}`; };

export type Kid = Node | string | null | false | undefined;
export function h(tag: string, props: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'on') e.addEventListener('click', v as () => void);
    else if (k === 'class') e.className = String(v);
    else if (v !== undefined && v !== false) e.setAttribute(k, String(v));
  }
  for (const k of kids) if (k) e.append(k);
  return e;
}
/** Inline drawing, only ever from fixed strings in this app. */
export function svg(html: string): Element { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild!; }
export const icon = (d: string) => svg(`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
export const url = (id: string) => `${import.meta.env.BASE_URL}cards/${id}.webp`;
export const img = (id: string, alt = '') => h('img', { src: url(id), alt, draggable: 'false' });

