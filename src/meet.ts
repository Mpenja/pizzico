// Meet the Cards: the stories, the gallery and a page for each card.
import { type Card, BAGATTO, GIUDIZIO, MATTO, MONDO, card, cardId, isTrump, points, rank, suitIx, trumpNo } from './engine';
import { HIDDEN, INFO, SOURCES, STORIES, SUIT_NOTES, TERMS, type Src } from './cards-data';
import { type Kid, RANKS, SUIT, cap, h, icon, img, nameOf, pts, tabOf } from './ui';

const big = (id: string, kind: 'large' | 'original') => `${import.meta.env.BASE_URL}${kind}/${id}.webp`;
/** The pack in its natural order: the Matto, the trumps, then each suit. */
export const ORDER: Card[] = [MATTO, ...Array.from({ length: 21 }, (_, i) => 56 + i), ...Array.from({ length: 56 }, (_, i) => i)];
const english = (c: Card) => (c === MATTO ? 'The Fool' : isTrump(c) ? `${trumpNo(c)}, ${{ 1: 'the Bagatto or Magician' }[trumpNo(c)] ?? nameOf(c).split(', ')[1]}` : nameOf(c));

/** What a card does in the game, from the rules themselves. */
export function inPlay(c: Card): string {
  const n = points(c), worth = n ? `Worth ${pts(n)}.` : 'Worth nothing in itself.';
  if (c === MATTO) return `${worth} You can play it at any time. It never wins a trick, but it comes back to you. It is part of the {gatti}.`;
  if (c === BAGATTO) return `${worth} It beats every suit card, but it is the lowest {trump} of all. It is part of the {gatti}, and wins 20 points as {Bagatto ultimo}.`;
  if (c === MONDO) return `${worth} It beats every card but one, the 20. It is part of the {gatti}.`;
  if (c === GIUDIZIO) return `${worth} But nothing beats it, not even the 21.`;
  if (isTrump(c)) return `${worth} It beats every suit card and the ${trumpNo(c) === 2 ? 'trump below it' : `${trumpNo(c) - 1} trumps below it`}.`;
  const r = rank(c), s = SUIT[suitIx(c)]!;
  if (r === 1) return `${worth} The ace is the lowest ${s.slice(0, -1)}, so it wins only if you lead it and the other player has no ${s} and no {trump}.`;
  if (r === 14) return `${worth} No other ${s.slice(0, -1)} beats it, but any {trump} does. It is part of the {family} of ${s}, and of three or four kings.`;
  if (r > 10) return `${worth} It beats every ${s.slice(0, -1)} below it. It is part of the {family} of ${s}, and of three or four ${RANKS[r - 1]}s.`;
  return `${worth} It beats the lower ${s}, and loses to the higher ones and to any {trump}.`;
}

export function meet(app: HTMLElement, leave: () => void) {
  let top = 0; // where the gallery was, to come back to
  const page = (cls: string, title: string, back: () => void, label: string, ...kids: Kid[]) => {
    const scroll = h('div', { class: 'scroll' }, ...kids), main = h('main', { class: `meet ${cls}` }, h('div', { class: 'bar' }, h('button', { 'aria-label': label, on: back }, icon('M15 5l-7 7 7 7')), h('div', { class: 'total' }, h('span', { class: 'fell' }, title))), scroll);
    app.replaceChildren(main); return scroll;
  };
  /** Text with its {terms} as buttons that explain themselves. */
  const rich = (t: string) => t.split(/(\{[^}]+\})/).filter(Boolean).map((x): Kid => { if (x[0] !== '{') return x; const w = x.slice(1, -1); return h('button', { class: 'term', on: () => term(w) }, w); });
  const term = (w: string) => {
    document.querySelector('.gloss')?.remove(); const from = document.activeElement as HTMLElement | null, close = () => { g.remove(); from?.focus({ preventScroll: true }); };
    const g = h('div', { class: 'gloss' }, h('div', { role: 'dialog', 'aria-label': w }, h('b', {}, cap(w)), h('p', {}, TERMS[w]!), h('button', { class: 'big main', on: close }, 'Close'))); g.addEventListener('click', e => { if (e.target === g) close(); });
    app.append(g); (g.querySelector('button') as HTMLElement).focus({ preventScroll: true });
  };
  const sources = (l: Src[]) => h('footer', { class: 'src' }, h('b', {}, l.length > 1 ? 'Sources' : 'Source'), ...l.map(s => h('a', { href: SOURCES[s][1], target: '_blank', rel: 'noopener' }, SOURCES[s][0])));
  const thumb = (c: Card, back: () => void) => { const i = img(cardId(c)); i.setAttribute('loading', 'lazy'); return h('button', { class: 'th', 'data-id': cardId(c), 'aria-label': nameOf(c), on: () => open(c, back) }, i, h('span', {}, tabOf(c))); };

  const gallery = () => {
    const group = (name: string, note: string, l: Card[]) => h('section', {}, h('h2', {}, name), note ? h('p', {}, note) : null, h('div', { class: 'grid' }, ...l.map(c => thumb(c, gallery))));
    const s = page('gallery', 'Meet the cards', leave, 'Back to the title', h('div', { class: 'tales' }, ...STORIES.map(t => h('button', { on: () => { top = s.scrollTop; story(t.id); } }, h('b', {}, t.name), h('small', {}, t.about)))),
      group('The Matto and the trumps', 'Tap any card to read about it.', ORDER.slice(0, 22)), ...SUIT.map((n, i) => group(cap(n), '', ORDER.slice(22 + i * 14, 36 + i * 14))));
    s.addEventListener('scroll', () => { top = s.scrollTop; }, { passive: true }); s.scrollTop = top;
  };
  const story = (id: string) => {
    const t = STORIES.find(x => x.id === id)!, here = () => story(id), next = STORIES[STORIES.indexOf(t) + 1];
    page('story', t.name, gallery, 'Back to the cards', ...t.parts.map((p): Kid => 'p' in p ? h('p', {}, ...rich(p.p))
      : 'show' in p ? h('figure', { class: `row3 n${p.show.length}` }, h('div', {}, ...p.show.map(i => thumb(card(i), here))), p.note ? h('figcaption', {}, p.note) : null)
      : 'compare' in p ? h('figure', { class: 'row3 n2' }, h('div', {}, ...(['original', 'large'] as const).map(k => h('div', {}, picture(p.compare, k), h('small', {}, k === 'large' ? 'Restored' : 'Original')))))
      : h('div', { class: 'grid hunt' }, ...HIDDEN.map(i => thumb(card(i), here)))), sources(t.src), next ? h('button', { class: 'big main', on: () => story(next.id) }, `Next: ${next.name}`) : h('button', { class: 'big main', on: gallery }, 'See all the cards'));
  };
  /** The small picture is always there. The large one, and the original, are fetched the first time and kept. */
  function picture(id: string, kind: 'large' | 'original') {
    const i = img(id, `${nameOf(card(id))}, ${kind === 'large' ? 'restored' : 'original scan'}`) as HTMLImageElement, note = h('em', { hidden: '' }, 'The original needs a connection the first time.'), box = h('div', { class: 'pic' }, i, note);
    if (kind === 'original') i.classList.add('waiting');
    const l = new Image(); l.onload = () => { i.src = l.src; i.classList.remove('waiting'); }; l.onerror = () => { if (kind === 'original') { note.hidden = false; i.hidden = true; } }; l.src = big(id, kind); return box;
  }
  const open = (c: Card, back: () => void) => {
    const id = cardId(c), n = INFO[id]!, at = ORDER.indexOf(c), suit = suitIx(c); let kind: 'large' | 'original' = 'large';
    const go = (d: number) => { const x = ORDER[at + d]; if (x !== undefined) open(x, back); };
    const frame = h('button', { class: 'frame', 'aria-label': 'Look closer', on: () => zoom(id, kind) }, picture(id, kind));
    const tabs = h('div', { class: 'seg', role: 'group', 'aria-label': 'Version' }, ...(['large', 'original'] as const).map(k => h('button', { 'aria-pressed': k === kind, on: () => { kind = k; frame.replaceChildren(picture(id, k)); [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'original' : 'large') === k))); } }, k === 'large' ? 'Restored' : 'Original')));
    const s = page('one', c === MATTO || isTrump(c) ? 'Trumps' : cap(SUIT[suit]!), back, 'Back', h('div', { class: 'top' }, frame, h('div', {}, h('h1', { lang: n.say ? 'it' : undefined }, n.it === '(no name)' ? 'XIII' : n.it), h('p', { class: 'en' }, english(c)), n.say ? h('p', { class: 'say2' }, n.say) : null, tabs, h('small', {}, 'Tap the card to look closer.'))),
      h('h2', {}, 'In the game'), h('p', {}, ...rich(inPlay(c))), h('h2', {}, 'In the picture'), h('p', {}, n.look), n.tale ? h('h2', {}, 'Its story') : null, n.tale ? h('p', {}, ...rich(n.tale)) : null,
      suit >= 0 && rank(c) > 1 && rank(c) <= 10 ? h('p', { class: 'note' }, SUIT_NOTES[suit]!) : null, n.src ? sources(n.src) : suit > 1 && rank(c) > 1 && rank(c) <= 10 ? sources(['wikiMarseille']) : null);
    const step = (d: number, label: string, path: string) => h('button', { 'aria-label': label, disabled: ORDER[at + d] === undefined, on: () => go(d) }, icon(path));
    app.querySelector('.meet .bar')!.append(step(-1, 'Previous card', 'M13 6l-6 6 6 6'), step(1, 'Next card', 'M11 6l6 6-6 6'));
    let x = 0, y = 0; s.addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0]!.clientX : NaN; y = e.touches[0]!.clientY; }, { passive: true });
    s.addEventListener('touchend', e => { const t = e.changedTouches[0]!, dx = t.clientX - x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(t.clientY - y) && (window.visualViewport?.scale ?? 1) < 1.05) go(dx < 0 ? 1 : -1); }, { passive: true });
  };
  const zoom = (id: string, kind: 'large' | 'original') => {
    const pic = picture(id, kind), z = h('div', { class: 'zoom', role: 'dialog', 'aria-label': `${nameOf(card(id))}, close up` }, h('div', { class: 'pan', tabindex: '0', 'aria-label': 'Scroll to look around' }, pic), h('button', { class: 'big paper', on: () => { z.remove(); (app.querySelector('.frame') as HTMLElement | null)?.focus({ preventScroll: true }); } }, 'Done'));
    app.append(z); const p = z.querySelector('.pan')!; p.scrollLeft = (p.scrollWidth - p.clientWidth) / 2; (z.querySelector('button') as HTMLElement).focus({ preventScroll: true });
  };
  gallery();
}
