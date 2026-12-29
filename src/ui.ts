// Small helpers for names and elements, shared by the screens.
import { type Card, type Meld, MATTO, isTrump, rank, suitIx, trumpNo } from './engine';

export const TRUMPS = ['Bagatto', 'Popess', 'Empress', 'Emperor', 'Pope', 'Lovers', 'Chariot', 'Justice', 'Hermit', 'Wheel of Fortune', 'Strength', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Stars', 'Moon', 'Sun', 'Judgment', 'World'];
export const RANKS = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'knight', 'queen', 'king'], SUIT = ['coins', 'cups', 'swords', 'batons'], ONE = ['a coin', 'a cup', 'a sword', 'a baton'];
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const nameOf = (c: Card) => (c === MATTO ? 'Matto' : isTrump(c) ? `${trumpNo(c)}, ${TRUMPS[trumpNo(c) - 1]}` : `${cap(RANKS[rank(c) - 1]!)} of ${SUIT[suitIx(c)]}`);
/** For the middle of a sentence. */
export const the = (c: Card) => (c === MATTO ? 'the Matto' : isTrump(c) ? `trump ${trumpNo(c)}` : `the ${RANKS[rank(c) - 1]} of ${SUIT[suitIx(c)]}`);
export const tabOf = (c: Card) => (c === MATTO ? 'M' : isTrump(c) ? String(trumpNo(c)) : ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'N', 'Q', 'K'][rank(c) - 1]!);
export const pts = (n: number) => `${n} point${n === 1 ? '' : 's'}`;
export const meldName = (m: Meld) => (m.kind === 'trionfi' ? `${m.cards.length} trumps` : m.kind === 'gatti' ? 'Gatti' : 'suit' in m ? `Family of ${SUIT[m.suit]}` : `${m.kind === 'terno' ? 'Three' : 'Four'} ${RANKS[(m as { rank: number }).rank - 1]}s`);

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

