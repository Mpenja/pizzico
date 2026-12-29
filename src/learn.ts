// The lessons on screen.
import { card } from './engine';
import { currentBack } from './backs';
import { tr } from './lang';
import { type Step, LESSONS } from './lessons';
import { sfx, unlock } from './sound';
import { h, icon, img, nameOf, tabOf } from './ui';

const KEY = 'pizzico:learned';
export const learned = (): string[] => { try { const l = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const keep = (id: string) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...learned(), id])])); } catch { /* it just isn't ticked */ } };
const face = (id: string, tab = true) => { const c = id === 'back' ? -1 : card(id), pic = img(id, c < 0 ? tr('The back of a card', 'Il dorso di una carta') : nameOf(c)); if (c < 0) pic.setAttribute('src', currentBack()); return [pic, tab && c >= 0 ? h('span', { class: `mark${id[0] === 't' ? ' trump' : ''}`, 'aria-hidden': 'true' }, tabOf(c)) : null]; };

export function lessons(app: HTMLElement, leave: () => void, firstHand: () => void) {
  const menu = () => {
    const done = learned(), next = LESSONS.findIndex(l => !done.includes(l.id));
    app.replaceChildren(h('main', { class: 'school' }, bar(tr('Learn to play', 'Impara a giocare'), leave, tr('Back to the title', 'Torna all’inizio')),
      h('p', { class: 'lead' }, tr('Seven short lessons, then a guided first hand.', 'Sette brevi lezioni, poi una mano guidata.')),
      h('ol', { class: 'list' }, ...LESSONS.map((l, i) => h('li', {}, h('button', { class: i === next ? 'next' : '', on: () => { unlock(); open(i, 0); } }, h('i', { 'aria-hidden': 'true' }, done.includes(l.id) ? '✓' : String(i + 1)), h('span', {}, h('b', {}, l.name), h('small', {}, l.about + (done.includes(l.id) ? tr('. Done', '. Fatta') : ''))))))),
      h('button', { class: `big ${next < 0 ? 'main' : 'paper'}`, on: () => { unlock(); firstHand(); } }, tr('Play a guided first hand', 'Gioca una mano guidata'))));
  };
  const bar = (title: string, on: () => void, label: string) => h('div', { class: 'bar' }, h('button', { 'aria-label': label, on }, icon('M15 5l-7 7 7 7')), h('div', { class: 'total' }, h('span', { class: 'fell' }, title)));
  const open = (i: number, j: number) => {
    const l = LESSONS[i]!, s = l.steps[j]!, last = j === l.steps.length - 1, found = new Set<string>();
    const onward = () => { if (!last) return open(i, j + 1); keep(l.id); if (i < LESSONS.length - 1) open(i + 1, 0); else firstHand(); };
    const back = () => (j ? open(i, j - 1) : menu());
    const say = h('div', { class: 'say', 'aria-live': 'polite' }), go = h('button', { class: 'big main', 'data-go': '1', on: onward }, !last ? tr('Next', 'Avanti') : i < LESSONS.length - 1 ? `${tr('Next', 'Avanti')}: ${LESSONS[i + 1]!.name}` : tr('Play my first hand', 'Gioca la prima mano')) as HTMLButtonElement;
    const slot = h('div', { class: 'pc slot2' }, tr('Your card', 'La tua carta')), table = s.led ? h('div', { class: 'duel' }, h('div', { class: 'pc' }, ...face(s.led, false)), slot) : null;
    const tell = (big: string, small: string, tone = '') => { say.className = `say ${tone}`; say.replaceChildren(h('div', {}, h('b', {}, big), h('span', {}, small))); };
    const tap = (id: string, b: HTMLElement, a: NonNullable<Step['ask']>) => {
      unlock(); if (!go.hidden || found.has(id)) return;
      if (!a.right.includes(id)) { sfx.knock(); hand!.querySelectorAll('.miss').forEach(x => x.classList.remove('miss')); b.classList.add('miss'); return tell(tr('Not that one', 'Non questa'), a.no[id]!, 'no'); }
      found.add(id); b.classList.add('hit'); sfx.card(); hand!.querySelectorAll('.miss').forEach(x => x.classList.remove('miss'));
      if (a.all && found.size < a.right.length) return tell(tr('Yes', 'Sì'), tr(`${a.right.length - found.size} more to find.`, a.right.length - found.size === 1 ? 'Ne manca una.' : `Ne mancano ${a.right.length - found.size}.`), 'good');
      if (s.led) { slot.replaceChildren(...face(id, false).filter((x): x is HTMLElement => !!x)); slot.classList.remove('slot2'); b.classList.add('played'); }
      sfx.chime(); tell(tr('That’s right', 'Esatto'), a.yes, 'good'); hand!.classList.add('done'); go.hidden = false; go.focus({ preventScroll: true });
    };
    const hand = s.ask && h('div', { class: `pick6 n${s.ask.hand.length}` }, ...s.ask.hand.map(id => { const b = h('button', { class: 'pc', 'data-id': id, 'aria-label': nameOf(card(id)), on: () => tap(id, b, s.ask!) }, ...face(id)); return b; }));
    if (s.ask) { tell(s.ask.all ? tr('Find them all', 'Trovale tutte') : tr('Your turn', 'Tocca a te'), s.ask.all ? tr('Tap each card.', 'Tocca ogni carta.') : tr('Tap a card.', 'Tocca una carta.')); go.hidden = true; }
    app.replaceChildren(h('main', { class: `school step${s.ask && !s.show && !s.led ? ' alone' : ''}` }, bar(`${i + 1}. ${l.name}`, back, tr('Back', 'Indietro')),
      h('div', { class: 'dots', role: 'img', 'aria-label': tr(`Step ${j + 1} of ${l.steps.length}`, `Passo ${j + 1} di ${l.steps.length}`) }, ...l.steps.map((_, k) => h('i', { class: k <= j ? 'on' : '' }))),
      h('div', { class: 'body' }, h('h1', {}, s.big), h('p', {}, s.text), s.show ? h('figure', { class: `show2 n${s.show.length}` }, h('div', {}, ...s.show.map(id => h('div', { class: 'pc' }, ...face(id, id !== 'back')))), s.note ? h('figcaption', {}, s.note) : null) : null, table),
      s.ask ? say : null, hand, h('div', { class: 'foot' }, go)));
  };
  menu();
}
