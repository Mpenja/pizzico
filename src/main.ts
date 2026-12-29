import '@fontsource/im-fell-double-pica-sc/latin-400.css';
import '@fontsource/im-fell-double-pica/latin-400-italic.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import './style.css';
import { type Level, guess } from './ai';
import {
  type Card, type HandScore, type Meld, type Rules, type Seat, type State, DEFAULT_RULES, MATTO, card, cardId, declare, extraHand, finishHand, isTrump, legalNow, matchWinner, melds, newMatch,
  play, points, rank, secondWins, startHand, suitIx, trumpNo,
} from './engine';
import { harbor } from './harbor';
import { setSound, sfx, unlock } from './sound';
import { think } from './think';
import { BUILT, check, keepFresh, renew, wasAtTable } from './update';

interface Settings { level: Level; rules: Rules; sound: boolean; fast: boolean; tabs: boolean; open: boolean }
interface Saved { s: State; opening: boolean; result: [HandScore, HandScore] | null; level: Level }
const load = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } };
const got = load<Partial<Settings>>('pizzico:settings') ?? {};
const set: Settings = { level: 'easy', sound: true, fast: false, tabs: true, open: true, ...got, rules: { ...DEFAULT_RULES, ...got.rules } };
const app = document.getElementById('app')!;
let game: Saved | null = load<Saved>('pizzico:game');
let run = 0;                 // changes whenever the table is left, so old animations stop
let screen: 'home' | 'table' = 'home';
const apply = () => { document.documentElement.classList.toggle('no-tabs', !set.tabs); setSound(set.sound); store('pizzico:settings', set); };
const save = () => store('pizzico:game', game);

const ME: Seat = 0, IT: Seat = 1;
const TRUMPS = ['Bagatto', 'Popess', 'Empress', 'Emperor', 'Pope', 'Lovers', 'Chariot', 'Justice', 'Hermit', 'Wheel of Fortune', 'Strength', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Stars', 'Moon', 'Sun', 'Judgment', 'World'];
const RANKS = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'knight', 'queen', 'king'], SUIT = ['coins', 'cups', 'swords', 'batons'], ONE = ['a coin', 'a cup', 'a sword', 'a baton'];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const nameOf = (c: Card) => (c === MATTO ? 'Matto' : isTrump(c) ? `${trumpNo(c)}, ${TRUMPS[trumpNo(c) - 1]}` : `${cap(RANKS[rank(c) - 1]!)} of ${SUIT[suitIx(c)]}`);
/** For the middle of a sentence. */
const the = (c: Card) => (c === MATTO ? 'the Matto' : isTrump(c) ? `trump ${trumpNo(c)}` : `the ${RANKS[rank(c) - 1]} of ${SUIT[suitIx(c)]}`);
const tabOf = (c: Card) => (c === MATTO ? 'M' : isTrump(c) ? String(trumpNo(c)) : ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'N', 'Q', 'K'][rank(c) - 1]!);
const pts = (n: number) => `${n} point${n === 1 ? '' : 's'}`;
const meldName = (m: Meld) => (m.kind === 'trionfi' ? `${m.cards.length} trumps` : m.kind === 'gatti' ? 'Gatti' : 'suit' in m ? `Family of ${SUIT[m.suit]}` : `${m.kind === 'terno' ? 'Three' : 'Four'} ${RANKS[(m as { rank: number }).rank - 1]}s`);

type Kid = Node | string | null | false | undefined;
function h(tag: string, props: Record<string, unknown> = {}, ...kids: Kid[]): HTMLElement {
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
function svg(html: string): Element { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild!; }
const icon = (d: string) => svg(`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, set.fast ? ms * 0.45 : ms));
const url = (id: string) => `${import.meta.env.BASE_URL}cards/${id}.webp`;
const img = (id: string, alt = '') => h('img', { src: url(id), alt, draggable: 'false' });

// ───────── title ─────────
function home() {
  if (renew()) return;
  run++; screen = 'home';
  const live = game && !(game.s.phase === 'matchOver' && matchWinner(game.s) !== -1) ? game : null;
  const start = () => { unlock(); game = { s: newMatch(set.rules, Math.random), opening: true, result: null, level: set.level }; save(); table(); };
  const fan = h('div', { class: 'fan', 'aria-hidden': 'true' }, img('t0'), img('t21'), img('t1'));
  app.replaceChildren(h('main', { class: 'home' },
    h('header', {}, h('h1', {}, 'Pizzico'), h('p', { lang: 'lij' }, 'taròcchi à pessigo')),
    h('div', { class: 'view' }, svg(harbor), fan),
    h('div', { class: 'sea' },
      seg<Level>('Computer', [['Easy', 'easy'], ['Hard', 'hard']], set.level, v => { set.level = v; if (game) { game.level = v; save(); } }),
      live && h('button', { class: 'big red', on: () => { unlock(); table(); } }, 'Continue', h('small', {}, `Hand ${live.s.handNo}, you ${live.s.totals[0]}, computer ${live.s.totals[1]}`)),
      h('button', { class: `big ${live ? 'paper' : 'red'}`, on: start }, live ? 'New match' : 'Play a match'),
      h('nav', {}, h('button', { on: rules }, 'How to play'), h('button', { on: options }, 'Options'), h('button', { on: credits }, 'Credits')))));
}
function seg<T>(label: string, opts: [string, T][], cur: T, pick: (v: T) => void) {
  const box = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  opts.forEach(([text, v]) => box.append(h('button', { 'aria-pressed': v === cur, on: () => { pick(v); apply(); [...box.children].forEach((c, i) => c.setAttribute('aria-pressed', String(opts[i]![1] === v))); } }, text)));
  return box;
}

// ───────── sheets ─────────
function sheet(title: string, ...kids: Kid[]) {
  const close = () => { e.remove(); if (screen === 'home') home(); };
  const e = h('section', { class: 'sheet', role: 'dialog', 'aria-label': title }, h('header', {}, h('h1', {}, title), h('button', { class: 'done', on: close }, 'Done')), ...kids);
  app.append(e); return e;
}
const H = (t: string) => h('h2', {}, t), P = (t: string) => h('p', {}, t), UL = (...l: Kid[]) => h('ul', {}, ...l.map(x => h('li', {}, x)));
function toggle(label: string, note: string, cur: boolean, f: (v: boolean) => void) {
  const b = h('button', { class: 'row', role: 'switch', 'aria-checked': cur, on: () => { cur = !cur; b.setAttribute('aria-checked', String(cur)); f(cur); apply(); if (screen === 'table') layout(); } }, h('span', {}, label, h('small', {}, note)), h('span', { class: 'sw' }));
  return b;
}
function version() {
  const says = h('small', { 'aria-live': 'polite' }, `This version: ${BUILT.toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}`);
  return h('button', { class: 'row', on: async () => { says.textContent = 'Looking for a newer version'; const c = await check(); says.textContent = c === 'latest' ? 'You have the newest version.' : c === 'offline' ? 'Couldn’t check. Are you online?' : 'Getting the new version. It opens by itself.'; } }, h('span', {}, 'Check for updates', says));
}
function options() {
  const r = set.rules;
  sheet('Options',
    toggle('Sound', 'Cards, recorded at a real table', set.sound, v => { set.sound = v; unlock(); }),
    toggle('Faster play', 'Shorter pauses', set.fast, v => { set.fast = v; }),
    toggle('Number tabs', 'A small number on each card in your hand', set.tabs, v => { set.tabs = v; }),
    toggle('Keep drawn cards in view', 'Cards the computer drew stay face up in its hand. Turn off to rely on your memory.', set.open, v => { set.open = v; }),
    H('House rules'), P('These vary from place to place in Liguria. Changes apply from your next new match.'),
    h('p', { class: 'lab' }, 'Length of a match'), seg('Length of a match', [['One hand', 1], ['Two hands', 2], ['Four hands', 4]], r.hands, v => { r.hands = v; }),
    toggle('Bagatto ultimo', '20 points for winning the last trick when the Bagatto is in it', r.bagattoUltimo, v => { r.bagattoUltimo = v; }),
    toggle('Pay for the Matto', 'Whoever plays the Matto owes a card from a later trick', r.mattoDebt, v => { r.mattoDebt = v; }),
    toggle('Gatti', '10 points for the Matto, 1 and 21 together', r.gatti, v => { r.gatti = v; }),
    toggle('Three of a kind', '5 points for three jacks, knights, queens or kings', r.terno, v => { r.terno = v; }),
    toggle('Beat a led trump', 'You must play a higher trump if you can', r.mustBeat, v => { r.mustBeat = v; }),
    H('Updates'), version());
}
function rules() {
  const small = (...ids: string[]) => h('div', { class: 'strip' }, ...ids.map(i => img(i, nameOf(card(i)))));
  sheet('How to play',
    P('Win tricks that hold valuable cards, and declare combinations while you still hold them. You play two hands, and the higher total wins.'),
    H('The cards'), P('There are four suits: coins, cups, swords and batons. Each runs from ace, the lowest, up to 10, jack, knight, queen and king.'),
    P('The 21 trumps beat every suit. The higher number wins, with one exception: the 20, Judgment, beats the 21, the World.'), small('t20', 't21'),
    H('Playing a trick'), P('One of you leads any card and the other answers.'), UL('Follow the suit led if you can.', 'If you can’t, play a trump.', 'If you have no trump either, play anything.', 'If a trump is led, answer with a trump if you have one.'),
    P('The winner takes both cards. Then you each draw one card, winner first, and show it. The winner leads next.'),
    P('After 24 tricks the stock is empty, and you play out the last 15 without drawing. By then, every card the computer holds can be worked out.'),
    H('The Matto'), P('You can play the Matto at any time. It never wins, but it comes back to you. In exchange, you give up a card from a trick you win later. If you win no more tricks, you lose the Matto.'), small('t0'),
    H('Card points'), UL('Kings, the Matto, the 1 and the 21: 4 each', 'Queens: 3', 'Knights: 2', 'Jacks: 1', 'Every trick you win: 1'), P('Between you, that always makes 91 points in a hand.'),
    H('Combinations'), P('Declare these before the first card, or after you draw. All their cards must still be in your hand, and one card can count in several.'),
    UL('10 or more trumps, not counting the Matto: 1 point for each', 'Gatti, the Matto with the 1 and the 21: 10', 'A family, all four court cards of a suit: 10', 'Four of the same court card: 10', 'Three of the same court card: 5'), small('t0', 't1', 't21'),
    P('If you later draw another trump, or the fourth of a kind, declare again for the extra points.'),
    H('Bagatto ultimo'), P('If the 1, the Bagatto, is played in the very last trick, whoever wins that trick scores 20 points.'));
}
function credits() {
  const a = (t: string, u: string) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
  sheet('Credits', H('The game'), h('p', {}, 'The rules come from ', a('sbiro.eu', 'https://sbiro-eu.pages.dev/ita/tarocchi-a-pizzico.html'), ', which recorded them from the players who still knew them, among them Romano Romani and Patrizia Cuneo of Genoa.'),
    H('The cards'), h('p', {}, 'Tarot pack by F. F. Solesio, Genoa, 1865. Source: Bibliothèque nationale de France, by way of ', a('Wikimedia Commons', 'https://commons.wikimedia.org/wiki/Category:Piedmontese_tarot_deck_-_Solesio_-_1865'), '.'),
    P('Restored for this app: the paper was cleaned and the faded ink strengthened. On 14 cards, letters too worn to read were replaced with the same letter from another card in the pack.'),
    H('Sounds and lettering'), P('The cards were recorded at a real card table. The typefaces are IM Fell Double Pica and Alegreya Sans, SIL Open Font License.'),
    H('The app'), h('p', {}, 'Free software under the GPL. If you know this game and something here looks wrong, please ', a('open an issue', 'https://github.com/Mpenja/pizzico/issues'), '.'));
}

// ───────── table ─────────
let board: HTMLElement, headEl: HTMLElement, sayEl: HTMLElement, tagMe: HTMLElement, tagIt: HTMLElement, stockEl: HTMLElement, slotEl: HTMLElement;
let els: HTMLElement[] = [];
let busy = true, sel: Card = -1, thinking = false;
/** What lies on the table: the computer's card and yours. After a trick the two drawn cards are shown there as well. */
let onTable: [Card, Card] = [-1, -1];
/** Drawn cards that have not reached a hand yet: still on the stock, or being shown. */
let coming: Card[] = [], shown = false;
let skipped = '';            // combinations you chose to keep quiet about, so that they are offered only once a trick
let hint: Card = -1;
const BASE = 210, ASPECT = 440 / 770; // every card is this tall, and is scaled into place

function table() {
  run++; screen = 'table'; sel = hint = -1; onTable = [-1, -1]; coming = []; shown = false; skipped = ''; busy = true;
  const btn = (label: string, d: string, on: () => void) => h('button', { 'aria-label': label, on }, icon(d));
  headEl = h('div', { class: 'total', 'aria-live': 'polite' });
  sayEl = h('div', { class: 'say', 'aria-live': 'polite' });
  tagMe = h('div', { class: 'tag me' }); tagIt = h('div', { class: 'tag it' }); stockEl = h('div', { class: 'left' }); slotEl = h('div', { class: 'slot' }, 'Your card');
  board = h('div', { class: 'board' }, slotEl, stockEl, tagIt, tagMe, sayEl);
  board.addEventListener('click', e => { if (e.target === board && sel >= 0) { sel = -1; tell(); layout(); } });
  board.style.setProperty('--h', `${BASE}px`); board.style.setProperty('--w', `${BASE * ASPECT}px`);
  app.replaceChildren(h('div', { class: 'bar' }, btn('Back to the title', 'M15 5l-7 7 7 7', home), headEl, h('button', { class: 'hint', on: askHint }, 'Hint'), btn('How to play', 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.01M12 3a9 9 0 1 0 .01 0', rules)), board);
  els = Array.from({ length: 78 }, (_, c) => {
    const e = h('div', { class: `card${isTrump(c) || c === MATTO ? ' trump' : ''}`, 'data-card': cardId(c), on: () => tap(c) }, h('div', { class: 'bk' }), h('div', { class: 'fc' }, img(cardId(c)), h('span', { class: 'tab', 'aria-hidden': 'true' }, tabOf(c))));
    e.addEventListener('keydown', k => { if ((k.key === 'Enter' || k.key === ' ') && e.classList.contains('mine')) { k.preventDefault(); tap(c); } });
    board.append(e); return e;
  });
  if (game!.opening) void dealIn(); else { layout(); if (game!.result) results(); else void loop(); }
}
/** The Matto, the trumps, then coins, cups, swords and batons, each from low to high. */
const order = (c: Card) => (c === MATTO ? -200 : isTrump(c) ? c - 100 : c);
const sorted = (l: Card[]) => l.slice().sort((a, b) => order(a) - order(b));

interface Geo { W: number; H: number; oh: number; th: number; ty: number; sayY: number; hh: number; handY: number; tagY: number }
function geo(): Geo {
  const W = board.clientWidth, H = board.clientHeight, SAY = 64, TAG = 26;
  const hh = Math.min(H * 0.182, 142, (W - 24) / 5.1 / ASPECT), oh = Math.min(H * 0.105, 78), handY = H - TAG - 4 - 2 * hh - 12, sayY = handY - SAY - 14, ty = 4 + oh + TAG + 4;
  return { W, H, oh, ty, th: Math.min(sayY - ty - 12, 232), sayY, hh, handY, tagY: H - TAG - 2 };
}
/** Puts every card where the state says it is; the style sheet does the moving. */
function layout(delay?: (c: Card) => number) {
  if (screen !== 'table') return;
  const g = geo(), s = game!.s, mine = !busy && s.turn === ME && s.phase === 'play', ok = mine ? legalNow(s) : [], tw = g.th * ASPECT;
  const sh = g.th * 0.62, sw = sh * ASPECT, gap = Math.min(16, (g.W - 2 * tw - sw - 28) / 2), x0 = (g.W - 2 * tw - sw - 2 * gap) / 2;
  const slot = [x0, x0 + tw + gap] as const, stockX = x0 + 2 * (tw + gap), stockY = g.ty + (g.th - sh) / 2 - 8;
  const put = (c: Card, x: number, y: number, ht: number, up: boolean, z: number, o: { hand?: boolean; gone?: boolean; deep?: boolean } = {}) => {
    const e = els[c]!; e.style.transitionDelay = delay ? `${delay(c)}ms` : '0ms'; e.style.transform = `translate(${x}px,${y}px) scale(${ht / BASE})`; e.style.zIndex = String(z);
    const can = !!o.hand && mine;
    e.classList.toggle('up', up); e.classList.toggle('gone', !!o.gone); e.classList.toggle('deep', !!o.deep); e.classList.toggle('mine', !!o.hand); e.classList.toggle('wait', !!o.hand && !mine);
    e.classList.toggle('dim', can && !ok.includes(c)); e.classList.toggle('pick', !!o.hand && c === sel); e.classList.toggle('hinted', !!o.hand && c === hint);
    if (o.hand) { e.setAttribute('role', 'button'); e.setAttribute('tabindex', can ? '0' : '-1'); e.setAttribute('aria-label', `${nameOf(c)}${can && !ok.includes(c) ? ', can’t be played now' : ''}`); }
    else { e.removeAttribute('role'); e.removeAttribute('tabindex'); e.removeAttribute('aria-label'); }
  };
  const away = new Set<Card>([...onTable, ...coming].filter(c => c >= 0));
  s.piles.forEach((p, i) => p.forEach(c => { if (!away.has(c)) put(c, g.W - 40, i === ME ? g.H + 20 : -90, 60, false, 1, { gone: true }); }));
  const n = s.stock.length; s.stock.forEach((c, i) => { const d = Math.min(n - i, 12) * 0.5; put(c, stockX + d, stockY + d, sh, false, 2 + n - i, { deep: i > 0 && i < n - 1 }); });
  // your hand, in two rows while it is long
  const hand = sorted(s.hands[ME].filter(c => !coming.includes(c))), rows = hand.length > 8 ? 2 : 1, first = rows === 2 ? Math.max(8, Math.ceil(hand.length / 2)) : hand.length, w = g.hh * ASPECT;
  hand.forEach((c, i) => {
    const r = i < first ? 0 : 1, k = r ? i - first : i, cols = Math.max(first, 5), step = Math.min(w + 5, (g.W - 20 - w) / (cols - 1)), inRow = r ? hand.length - first : first;
    const left = rows === 2 ? 10 : (g.W - w - step * (inRow - 1)) / 2;
    put(c, left + k * step, g.handY + (rows === 2 ? r * (g.hh + 10) : g.hh * 0.5) - (c === sel ? 13 : 0), g.hh, true, c === sel ? 95 : 60 + i, { hand: true });
  });
  // the computer's hand: hidden cards, then the ones you have seen
  const its = s.hands[IT].filter(c => !coming.includes(c)), seen = set.open ? sorted(its.filter(c => s.open[IT].includes(c))) : [], all = [...its.filter(c => !seen.includes(c)).sort((a, b) => a - b), ...seen];
  const ow = g.oh * ASPECT, os = Math.min(ow * 0.62, (g.W - 20 - ow) / Math.max(all.length - 1, 1));
  all.forEach((c, i) => put(c, (g.W - ow - os * (all.length - 1)) / 2 + i * os, 4, g.oh, seen.includes(c), 20 + i));
  coming.forEach((c, i) => { if (shown) put(c, slot[s.hands[ME].includes(c) ? 1 : 0], g.ty, g.th, true, 90); else put(c, stockX, stockY, sh, false, 80 - i); });
  onTable.forEach((c, i) => { if (c >= 0) put(c, slot[i]!, g.ty, g.th, true, 88); });
  Object.assign(slotEl.style, { left: `${slot[1]}px`, top: `${g.ty}px`, width: `${tw}px`, height: `${g.th}px`, visibility: mine ? '' : 'hidden' });
  Object.assign(stockEl.style, { left: `${stockX - 12}px`, top: `${stockY + sh + 12}px`, width: `${sw + 24}px` }); stockEl.textContent = n ? `${n} left` : ''; stockEl.classList.toggle('empty', !n);
  sayEl.style.top = `${g.sayY}px`; tagIt.style.top = `${4 + g.oh + 3}px`; tagMe.style.top = `${g.tagY}px`;
  const tag = (e: HTMLElement, p: Seat, who: string) => e.replaceChildren(h('b', {}, who), h('span', {}, [`${s.tricks[p]} trick${s.tricks[p] === 1 ? '' : 's'}`, s.melds[p] ? `${s.melds[p]} declared` : '', s.matto.by === p && !s.matto.settled ? 'owes for the Matto' : ''].filter(Boolean).join(', ')));
  tag(tagMe, ME, s.dealer === ME ? 'You (dealer)' : 'You'); tag(tagIt, IT, s.dealer === IT ? 'Computer (dealer)' : 'Computer');
  headEl.replaceChildren(...(s.handNo > 1 || s.phase === 'matchOver' ? [h('span', {}, 'You ', h('b', {}, String(s.totals[0]))), h('span', {}, 'Computer ', h('b', {}, String(s.totals[1])))] : [h('span', { class: 'fell' }, s.rules.hands === 1 ? 'One hand' : 'First hand')]));
}
function message(big: string, small = '', tone = '', ...acts: Kid[]) { sayEl.className = `say ${tone}`; sayEl.replaceChildren(h('div', {}, h('b', {}, big), small ? h('span', {}, small) : null), ...acts.filter((x): x is Node => x instanceof Node)); }
/** Says what is going on, what you may do, or what the card you lifted would do. */
function tell() {
  const s = game!.s; if (busy) return;
  const offers = s.led < 0 ? melds(s, ME).filter(m => !skipped.includes(`|${m.kind}${m.cards.join()}|`)) : [];
  if (sel >= 0) return describe(sel);
  if (offers.length) {
    const m = offers[0]!;
    return message(meldName(m), `Show ${m.cards.length > 4 ? 'them' : 'these cards'} for ${pts(m.gain)}`, 'gold', h('button', { 'data-act': 'later', class: 'quiet', on: () => { skipped += `|${m.kind}${m.cards.join()}|`; void loop(); } }, 'Not now'), h('button', { 'data-act': 'declare', on: () => void declareMine(m) }, 'Declare'));
  }
  if (s.led < 0) return message('Your lead', s.tricks[0] + s.tricks[1] ? 'You won the last trick. Play any card.' : 'Play any card to begin.');
  const ok = legalNow(s), led = s.led;
  if (led === MATTO) return message('The computer led the Matto', 'You win this trick. Play any card.');
  const suit = ok.some(c => suitIx(c) >= 0 && suitIx(c) === suitIx(led)), t = ok.some(isTrump);
  message(nameOf(led), isTrump(led) ? (t ? 'Answer with a trump.' : 'You have no trumps, so play any card.') : suit ? `Follow with ${ONE[suitIx(led)]}.` : t ? `You have no ${SUIT[suitIx(led)]}, so play a trump.` : `No ${SUIT[suitIx(led)]} and no trumps: play any card.`);
}
function describe(c: Card) {
  const s = game!.s, led = s.led, ok = legalNow(s).includes(c), n = points(c), worth = n ? `Worth ${n}. ` : '';
  if (!ok) {
    const h0 = s.hands[ME], why = isTrump(led) ? (s.rules.mustBeat && isTrump(c) ? 'You can beat that trump, so you must.' : 'A trump was led, so answer with a trump.') : h0.some(x => suitIx(x) === suitIx(led)) ? `You have ${SUIT[suitIx(led)]}, so follow with ${ONE[suitIx(led)]}.` : `You have no ${SUIT[suitIx(led)]}, so play a trump.`;
    return message(nameOf(c), `Not now. ${why}`, 'no');
  }
  if (c === MATTO) return message('Matto', 'Never wins, but comes back to you. Tap again.');
  if (led < 0) return message(nameOf(c), `${worth}Tap again to lead it.`);
  message(nameOf(c), secondWins(led, c) ? 'Wins the trick. Tap again to play.' : `${worth}Loses the trick. Tap again.`);
}
function tap(c: Card) {
  unlock(); const s = game!.s;
  if (busy || s.turn !== ME || !s.hands[ME].includes(c)) return;
  if (sel === c && legalNow(s).includes(c)) { void turn(c).then(on => on && void loop()); return; }
  sel = sel === c ? -1 : c; tell(); layout();
}
async function askHint() {
  const s = game!.s; if (busy || thinking || s.turn !== ME || s.phase !== 'play') return;
  const me = run, at = s.hands[ME].length; thinking = true; message('Thinking it over', 'Using only what you can see');
  const c = await think(guess(s, ME, Math.random), 'hard', 600); thinking = false;
  if (me !== run || busy || s.hands[ME].length !== at || s.turn !== ME) return;
  hint = sel = c; describe(c); const big = sayEl.querySelector('b'); if (big) big.textContent = `Try ${the(c)}`; layout();
}

const STEP = 45;
async function dealIn() {
  const me = run, s = game!.s, real = { hands: s.hands, stock: s.stock }; busy = true;
  message(s.dealer === ME ? 'You deal' : 'The computer deals', s.dealer === ME ? 'The computer leads first.' : 'You lead first.');
  // draws the full pack without leaving it in the game, so that a save at any moment holds the real deal
  Object.assign(s, { stock: [...s.hands[0], ...s.hands[1], ...s.stock], hands: [[], []] }); layout(); Object.assign(s, real);
  await wait(400); if (me !== run) return;
  if (!set.fast && sfx.shuffle()) await wait(2250); if (me !== run) return;
  const a = sorted(s.hands[ME]), b = s.hands[IT], all = a.flatMap((c, i) => (s.dealer === ME ? [b[i]!, c] : [c, b[i]!]));
  layout(c => Math.max(0, all.indexOf(c)) * STEP); sfx.deal(all.length, STEP / 1000); await new Promise(r => setTimeout(r, all.length * STEP + 450)); if (me !== run) return;
  game!.opening = false; save(); void loop();
}
/** Runs the computer's side until there is something for you to do. */
async function loop() {
  const me = run;
  for (;;) {
    const s = game!.s; sel = hint = -1;
    if (s.phase !== 'play') return endHand();
    if (s.led < 0) for (const m of melds(s, IT)) { busy = true; if (!melds(s, IT).some(x => x.kind === m.kind && x.cards.join() === m.cards.join())) continue; declare(s, IT, m); save(); await announce('The computer', m); if (me !== run) return; }
    const offer = s.led < 0 && melds(s, ME).some(m => !skipped.includes(`|${m.kind}${m.cards.join()}|`));
    if (s.turn === ME) { busy = false; layout(); tell(); return; }
    if (offer) { busy = false; tell(); busy = true; layout(); return; } // the computer waits to lead until you have answered
    busy = true; layout(); message(s.led < 0 ? 'The computer leads' : 'The computer’s turn');
    const [c] = await Promise.all([think(guess(s, IT, Math.random), game!.level, set.fast ? 350 : 600), wait(520)]); if (me !== run) return;
    if (!(await turn(c))) return;
  }
}
async function announce(who: string, m: Meld) {
  layout(); sfx.chime();
  const e = h('div', { class: 'show', role: 'status' }, h('b', {}, meldName(m)), h('div', { class: m.cards.length > 5 ? 'many' : '' }, ...sorted(m.cards).map(c => img(cardId(c), nameOf(c)))), h('span', {}, `${who}: ${pts(m.gain)}`)); board.append(e);
  message(`${who} declared`, `${meldName(m)}, ${pts(m.gain)}`, 'gold'); await wait(who === 'You' ? 1500 : 2300); e.remove();
}
async function declareMine(m: Meld) { const me = run; busy = true; declare(game!.s, ME, m); save(); await announce('You', m); if (me === run) void loop(); }

/** Plays a card and shows the trick, the draw and what changed hands. Says whether the game may go on. */
async function turn(c: Card): Promise<boolean> {
  const me = run, s = game!.s, p = s.turn; busy = true; sel = hint = -1;
  const r = play(s, c); onTable[p === ME ? 1 : 0] = c; if (r?.drew) coming = r.drew; save();
  layout(); sfx.card(); if (!r) { if (p === ME) message('The computer’s turn'); await wait(p === ME ? 380 : 320); return me === run; }
  skipped = '';
  const won = r.winner === ME, value = 1 + r.cards.reduce((a, x) => a + (x === MATTO ? 0 : points(x)), 0), fool = r.cards.includes(MATTO);
  message(won ? 'You take the trick' : 'The computer takes the trick', `${pts(value)}${fool ? `. The Matto goes back to ${s.matto.by === ME ? 'you' : 'the computer'}` : ''}`, won ? 'good' : '');
  await wait(p === ME ? 1150 : 1350); if (me !== run) return false;
  onTable = [-1, -1]; layout(); sfx.take(); await wait(380); if (me !== run) return false;
  if (r.last && s.ultimo !== -1) { sfx.sweep(); message('Bagatto ultimo!', `${s.ultimo === ME ? 'You score' : 'The computer scores'} 20 points`, 'gold'); await wait(1900); if (me !== run) return false; }
  if (r.paid >= 0) { const lost = r.paid === MATTO, mine = s.matto.by === ME; message(lost ? 'The Matto is lost' : 'The Matto is paid for', lost ? `${mine ? 'You' : 'The computer'} won no trick after it` : `${mine ? 'You give the computer' : 'The computer gives you'} ${the(r.paid)}`); await wait(1500); if (me !== run) return false; }
  if (r.drew) {
    shown = true; layout(); sfx.card(); const mine = r.drew[won ? 0 : 1], its = r.drew[won ? 1 : 0];
    message(`You draw ${the(mine)}`, `The computer draws ${the(its)}`); await wait(1000); if (me !== run) return false;
    coming = []; shown = false; layout(); await wait(300);
    if (!s.stock.length && me === run) { message('The stock is empty', '15 tricks left, and no more drawing'); await wait(1700); }
  }
  return me === run;
}

async function endHand() {
  const me = run; busy = true; layout(); game!.result = finishHand(game!.s); save(); message('The hand is over'); await wait(600); if (me === run) results();
}
function results() {
  const s = game!.s, [a, b] = game!.result!, over = s.phase === 'matchOver', w = matchWinner(s), one = s.handNo === 1 && over;
  const row = (name: string, x: number, y: number, cls = '') => h('tr', { class: cls }, h('th', { scope: 'row' }, name), h('td', {}, String(x)), h('td', {}, String(y)));
  const next = () => { unlock(); e.remove(); if (over && w !== -1) game = { s: newMatch(set.rules, Math.random), opening: true, result: null, level: set.level }; else { (over ? extraHand : startHand)(s, Math.random); game!.opening = true; game!.result = null; } save(); table(); };
  const title = !over ? 'End of the hand' : w === ME ? 'You win!' : w === IT ? 'The computer wins' : 'Pareggio: a draw';
  const e = h('section', { class: `sheet result${over && w === ME ? ' win' : ''}`, role: 'dialog', 'aria-label': title }, h('h1', {}, title),
    over && w === -1 && P('The match is level. One more hand decides it.'),
    h('table', {}, h('thead', {}, h('tr', {}, h('td'), h('th', { scope: 'col' }, 'You'), h('th', { scope: 'col' }, 'Computer'))), h('tbody', {}, row('Tricks', a.tricks, b.tricks), row('Card points', a.cards, b.cards), row('Combinations', a.melds, b.melds), (a.ultimo || b.ultimo) ? row('Bagatto ultimo', a.ultimo, b.ultimo) : null, row('This hand', a.total, b.total, 'sum'), !one && row('Match', s.totals[0], s.totals[1], 'sum'))),
    h('div', { class: 'acts' }, h('button', { class: 'big red', 'data-next': '1', on: next }, over ? (w === -1 ? 'Play the decider' : 'New match') : 'Next hand'), h('button', { class: 'big paper', on: home }, 'Back to the title')));
  if (over) { game!.level = set.level; if (w === ME) sfx.sweep(); }
  app.append(e); (e.querySelector('[data-next]') as HTMLElement).focus({ preventScroll: true });
}

addEventListener('resize', () => { if (screen === 'table') layout(); });
apply();
keepFresh(() => screen === 'home' && !document.querySelector('.sheet'), () => screen === 'table');
if (location.hash === '#test') Object.assign(window, { pizzico: { get game() { return game; }, set game(g) { game = g; }, table, home, layout } });
if (wasAtTable() && game) table(); else home();
