// Meet the Cards: the stories, the gallery and a page for each card.
import { type Card, BAGATTO, GIUDIZIO, MATTO, MONDO, card, cardId, isTrump, points, rank, suitIx, trumpNo } from './engine';
import { HIDDEN, INFO, SOURCES, STORIES, SUIT_NOTES, TERMS, type Src } from './cards-data';
import { LANG, tr } from './lang';
import { type Kid, COURTS, SUIT, TRUMPS, cap, h, icon, img, nameOf, pts, tabOf } from './ui';

const big = (id: string, kind: 'large' | 'original') => `${import.meta.env.BASE_URL}${kind}/${id}.webp`;
/** The pack in its natural order: the Matto, the trumps, then each suit. */
export const ORDER: Card[] = [MATTO, ...Array.from({ length: 21 }, (_, i) => 56 + i), ...Array.from({ length: 56 }, (_, i) => i)];
/** The line under a card's name: what it is in the player's own language. */
const plain = (c: Card) => { const n = trumpNo(c); return tr(c === MATTO ? 'The Fool' : isTrump(c) ? `${n}, ${n === 1 ? 'the Bagatto or Magician' : TRUMPS[n - 1]}` : nameOf(c), c === MATTO ? 'Senza numero' : isTrump(c) ? `Trionfo ${n}${n === 7 || n === 13 ? `, ${TRUMPS[n - 1]}` : ''}` : nameOf(c)); };

/** What a card does in the game, from the rules themselves. */
export function inPlay(c: Card): string {
  const n = points(c), k = trumpNo(c), r = rank(c), s = SUIT[suitIx(c)]!, court = COURTS[r - 11];
  const worth = n ? tr(`Worth ${pts(n)}.`, `Vale ${pts(n)}.`) : tr('Worth nothing in itself.', 'Da sola non vale punti.');
  if (c === MATTO) return `${worth} ${tr('You can play it at any time. It never wins a trick, but it comes back to you. It is part of the {gatti}.', 'Puoi giocarlo in qualunque momento. Non vince mai la presa, ma torna da te. Fa parte dei {Gatti}.')}`;
  if (c === BAGATTO) return `${worth} ${tr('It beats every suit card, but it is the lowest {trump} of all. It is part of the {gatti}, and wins 20 points as {Bagatto ultimo}.', 'Batte tutte le carte di seme, ma è il più basso dei {trionfi}. Fa parte dei {Gatti} e può dare 20 punti come {Bagatto ultimo}.')}`;
  if (c === MONDO) return `${worth} ${tr('It beats every card but one, the 20. It is part of the {gatti}.', 'Batte tutte le carte tranne una, il 20. Fa parte dei {Gatti}.')}`;
  if (c === GIUDIZIO) return `${worth} ${tr('But nothing beats it, not even the 21.', 'Ma non la batte nessuno, nemmeno il 21.')}`;
  if (isTrump(c)) return `${worth} ${tr(`It beats every suit card and the ${k === 2 ? 'trump below it' : `${k - 1} trumps below it`}.`, `Batte tutte le carte di seme e ${k === 2 ? 'l’unico trionfo più basso' : `i ${k - 1} trionfi più bassi`}.`)}`;
  if (r === 1) return `${worth} ${tr(`The ace is the lowest ${s.slice(0, -1)}, so it wins only if you lead it and the other player has no ${s} and no {trump}.`, `L’asso è la carta di ${s} più bassa: vince solo se attacchi con l’asso e l’avversario non ha né ${s} né {trionfi}.`)}`;
  if (r === 14) return `${worth} ${tr(`No other ${s.slice(0, -1)} beats it, but any {trump} does. It is part of the {family} of ${s}, and of three or four kings.`, `Nessuna carta di ${s} lo batte, ma qualunque trionfo sì. Fa parte della {famiglia} di ${s} e del terno o quaterno di re.`)}`;
  if (r > 10) return `${worth} ${tr(`It beats every ${s.slice(0, -1)} below it. It is part of the {family} of ${s}, and of three or four ${court}.`, `Batte tutte le carte di ${s} più basse. Fa parte della {famiglia} di ${s} e del terno o quaterno di ${court}.`)}`;
  return `${worth} ${tr(`It beats the lower ${s}, and loses to the higher ones and to any {trump}.`, `Batte le carte di ${s} più basse, e perde contro quelle più alte e contro tutti i {trionfi}.`)}`;
}

export function meet(app: HTMLElement, leave: () => void) {
  let top = 0; // where the gallery was, to come back to
  const page = (cls: string, title: string, back: () => void, label: string, ...kids: Kid[]) => {
    const scroll = h('div', { class: 'scroll' }, ...kids), main = h('main', { class: `meet ${cls}` }, h('div', { class: 'bar' }, h('button', { 'aria-label': label, on: back }, icon('M15 5l-7 7 7 7')), h('div', { class: 'total' }, h('span', { class: 'fell' }, title))), scroll);
    app.replaceChildren(main); return scroll;
  };
  /** Text with its {terms} as buttons that explain themselves. */
  const rich = (t: string) => t.split(/(\{[^}]+\})/).filter(Boolean).map((x): Kid => { if (x[0] !== '{') return x; const [w, entry = w] = x.slice(1, -1).split('|') as [string, string?]; return h('button', { class: 'term', on: () => term(entry) }, w); });
  const term = (w: string) => {
    document.querySelector('.gloss')?.remove(); const from = document.activeElement as HTMLElement | null, close = () => { g.remove(); from?.focus({ preventScroll: true }); };
    const g = h('div', { class: 'gloss' }, h('div', { role: 'dialog', 'aria-label': w }, h('b', {}, cap(w)), h('p', {}, TERMS[w]!), h('button', { class: 'big main', on: close }, tr('Close', 'Chiudi')))); g.addEventListener('click', e => { if (e.target === g) close(); });
    app.append(g); (g.querySelector('button') as HTMLElement).focus({ preventScroll: true });
  };
  const sources = (l: Src[]) => h('footer', { class: 'src' }, h('b', {}, l.length > 1 ? tr('Sources', 'Fonti') : tr('Source', 'Fonte')), ...l.map(s => h('a', { href: SOURCES[s][1], target: '_blank', rel: 'noopener' }, SOURCES[s][0])));
  const thumb = (c: Card, back: () => void) => { const i = img(cardId(c)); i.setAttribute('loading', 'lazy'); return h('button', { class: 'th', 'data-id': cardId(c), 'aria-label': nameOf(c), on: () => open(c, back) }, i, h('span', {}, tabOf(c))); };

  const gallery = () => {
    const group = (name: string, note: string, l: Card[]) => h('section', {}, h('h2', {}, name), note ? h('p', {}, note) : null, h('div', { class: 'grid' }, ...l.map(c => thumb(c, gallery))));
    const s = page('gallery', tr('Meet the cards', 'Le carte da vicino'), leave, tr('Back to the title', 'Torna all’inizio'), h('div', { class: 'tales' }, ...STORIES.map(t => h('button', { on: () => { top = s.scrollTop; story(t.id); } }, h('b', {}, t.name), h('small', {}, t.about)))),
      group(tr('The Matto and the trumps', 'Il Matto e i trionfi'), tr('Tap any card to read about it.', 'Tocca una carta per conoscerla.'), ORDER.slice(0, 22)), ...SUIT.map((n, i) => group(cap(n), '', ORDER.slice(22 + i * 14, 36 + i * 14))));
    s.addEventListener('scroll', () => { top = s.scrollTop; }, { passive: true }); s.scrollTop = top;
  };
  const story = (id: string) => {
    const t = STORIES.find(x => x.id === id)!, here = () => story(id), next = STORIES[STORIES.indexOf(t) + 1];
    page('story', t.name, gallery, tr('Back to the cards', 'Torna alle carte'), ...t.parts.map((p): Kid => 'p' in p ? h('p', {}, ...rich(p.p))
      : 'show' in p ? h('figure', { class: `row3 n${p.show.length}` }, h('div', {}, ...p.show.map(i => thumb(card(i), here))), p.note ? h('figcaption', {}, p.note) : null)
      : 'compare' in p ? h('figure', { class: 'row3 n2' }, h('div', {}, ...(['original', 'large'] as const).map(k => h('div', {}, picture(p.compare, k), h('small', {}, k === 'large' ? tr('Restored', 'Restauro') : tr('Original', 'Originale'))))))
      : h('div', { class: 'grid hunt' }, ...HIDDEN.map(i => thumb(card(i), here)))), sources(t.src), next ? h('button', { class: 'big main', on: () => story(next.id) }, `${tr('Next', 'Avanti')}: ${next.name}`) : h('button', { class: 'big main', on: gallery }, tr('See all the cards', 'Vedi tutte le carte')));
  };
  /** The small picture is always there. The large one, and the original, are fetched the first time and kept. */
  function picture(id: string, kind: 'large' | 'original') {
    const i = img(id, `${nameOf(card(id))}, ${kind === 'large' ? tr('restored', 'restaurata') : tr('original scan', 'scansione originale')}`) as HTMLImageElement, note = h('em', { hidden: '' }, tr('The original needs a connection the first time.', 'La prima volta, per l’originale serve la connessione.')), box = h('div', { class: 'pic' }, i, note);
    if (kind === 'original') i.classList.add('waiting');
    const l = new Image(); l.onload = () => { i.src = l.src; i.classList.remove('waiting'); }; l.onerror = () => { if (kind === 'original') { note.hidden = false; i.hidden = true; } }; l.src = big(id, kind); return box;
  }
  const open = (c: Card, back: () => void) => {
    const id = cardId(c), n = INFO[id]!, at = ORDER.indexOf(c), suit = suitIx(c); let kind: 'large' | 'original' = 'large';
    const go = (d: number) => { const x = ORDER[at + d]; if (x !== undefined) open(x, back); };
    const frame = h('button', { class: 'frame', 'aria-label': tr('Look closer', 'Guarda da vicino'), on: () => zoom(id, kind) }, picture(id, kind));
    const tabs = h('div', { class: 'seg', role: 'group', 'aria-label': tr('Version', 'Versione') }, ...(['large', 'original'] as const).map(k => h('button', { 'aria-pressed': k === kind, on: () => { kind = k; frame.replaceChildren(picture(id, k)); [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'original' : 'large') === k))); } }, k === 'large' ? tr('Restored', 'Restauro') : tr('Original', 'Originale'))));
    const s = page('one', c === MATTO || isTrump(c) ? tr('Trumps', 'Trionfi') : cap(SUIT[suit]!), back, tr('Back', 'Indietro'), h('div', { class: 'top' }, frame, h('div', {}, h('h1', { lang: n.say ? 'it' : undefined }, n.it === '(no name)' ? 'XIII' : n.it), h('p', { class: 'en' }, plain(c)), n.say && LANG === 'en' ? h('p', { class: 'say2' }, n.say) : null, tabs, h('small', {}, tr('Tap the card to look closer.', 'Tocca la carta per vederla da vicino.')))),
      h('h2', {}, tr('In the game', 'Nel gioco')), h('p', {}, ...rich(inPlay(c))), h('h2', {}, tr('In the picture', 'Nella figura')), h('p', {}, n.look), n.tale ? h('h2', {}, tr('Its story', 'La sua storia')) : null, n.tale ? h('p', {}, ...rich(n.tale)) : null,
      suit >= 0 && rank(c) > 1 && rank(c) <= 10 ? h('p', { class: 'note' }, SUIT_NOTES[suit]!) : null, n.src ? sources(n.src) : suit > 1 && rank(c) > 1 && rank(c) <= 10 ? sources(['wikiMarseille']) : null);
    const step = (d: number, label: string, path: string) => h('button', { 'aria-label': label, disabled: ORDER[at + d] === undefined, on: () => go(d) }, icon(path));
    app.querySelector('.meet .bar')!.append(step(-1, tr('Previous card', 'Carta precedente'), 'M13 6l-6 6 6 6'), step(1, tr('Next card', 'Carta successiva'), 'M11 6l6 6-6 6'));
    let x = 0, y = 0; s.addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0]!.clientX : NaN; y = e.touches[0]!.clientY; }, { passive: true });
    s.addEventListener('touchend', e => { const t = e.changedTouches[0]!, dx = t.clientX - x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(t.clientY - y) && (window.visualViewport?.scale ?? 1) < 1.05) go(dx < 0 ? 1 : -1); }, { passive: true });
  };
  const zoom = (id: string, kind: 'large' | 'original') => {
    const pic = picture(id, kind), z = h('div', { class: 'zoom', role: 'dialog', 'aria-label': `${nameOf(card(id))}, ${tr('close up', 'da vicino')}` }, h('div', { class: 'pan', tabindex: '0', 'aria-label': tr('Scroll to look around', 'Scorri per esplorare') }, pic), h('button', { class: 'big paper', on: () => { z.remove(); (app.querySelector('.frame') as HTMLElement | null)?.focus({ preventScroll: true }); } }, tr('Done', 'Fine')));
    app.append(z); const p = z.querySelector('.pan')!; p.scrollLeft = (p.scrollWidth - p.clientWidth) / 2; (z.querySelector('button') as HTMLElement).focus({ preventScroll: true });
  };
  gallery();
}
