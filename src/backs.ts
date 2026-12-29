// The backs of the cards: the 1865 one in several inks, some made from the pack's own pictures, and some about Genoa and Liguria. Made by tools/backs*.py.
import { tr } from './lang';
export interface Back { id: string; name: string; note: string }
export const BACKS: { name: string; backs: Back[] }[] = [
  { name: tr('The 1865 back', 'Il dorso del 1865'), backs: [
    { id: 'originale', name: 'Originale', note: tr('The back this pack was printed with, in black ink.', 'Il dorso con cui fu stampato questo mazzo, in inchiostro nero.') },
    { id: 'blu', name: 'Blu', note: tr('In the blue of the lines on the faces.', 'Nel blu dei contorni delle figure.') },
    { id: 'mare', name: 'Verde mare', note: tr('In the sea-green of this app.', 'Nel verde mare di questa app.') },
    { id: 'rosso', name: 'Rosso', note: tr('In the red of the court cards’ clothes.', 'Nel rosso delle vesti delle figure.') },
    { id: 'oro', name: 'Oro', note: tr('Gold on deep blue.', 'Oro su blu profondo.') },
    { id: 'notte', name: 'Notte', note: tr('Paper-white on a night sky.', 'Bianco carta su un cielo notturno.') } ] },
  { name: tr('From the cards', 'Dalle carte'), backs: [
    { id: 'pizzico', name: 'Pizzico', note: tr('The Bagatto’s hand, pinching his wand.', 'La mano del Bagatto che stringe la bacchetta.') },
    { id: 'sole', name: 'Il Sole', note: tr('The face from trump 19, by day.', 'Il volto del trionfo 19, di giorno.') },
    { id: 'luna', name: 'La Luna', note: tr('The face from trump 18, by night.', 'Il volto del trionfo 18, di notte.') },
    { id: 'stelle', name: 'Le Stelle', note: tr('The stars from trump 17.', 'Le stelle del trionfo 17.') },
    { id: 'danari', name: 'Denari', note: tr('The coin from the 2 of coins.', 'La moneta del 2 di denari.') },
    { id: 'bastoni', name: 'Bastoni', note: tr('The woven crossing from the 10 of batons.', 'L’intreccio del 10 di bastoni.') } ] },
  { name: tr('Genoa and Liguria', 'Genova e la Liguria'), backs: [
    { id: 'boccadasse', name: 'Boccadasse', note: tr('The little harbor, and its reflection.', 'Il porticciolo e il suo riflesso.') },
    { id: 'facciata', name: 'Facciata', note: tr('Many Ligurian houses have painted fronts, where even the window frames are done with a brush.', 'Molte case liguri hanno la facciata dipinta, dove anche le cornici delle finestre sono fatte con il pennello.') },
    { id: 'jeans', name: 'Jeans', note: tr('Genoa made a sturdy blue cloth. Its French name, Gênes, gave us the word jeans.', 'Genova produceva una robusta tela blu. Dal suo nome francese, Gênes, viene la parola jeans.') },
    { id: 'mezzaro', name: 'Mezzaro', note: tr('The big flowered shawl of Genoa, printed with wooden blocks like these cards. Its favorite picture was a great tree.', 'Il grande scialle fiorito di Genova, stampato con matrici di legno come queste carte. Il motivo preferito era un grande albero.') },
    { id: 'ardesia', name: 'Ardesia', note: tr('Slate, the dark stone of Ligurian roofs.', 'La pietra scura dei tetti liguri.') },
    { id: 'portovenere', name: 'Portovenere', note: tr('The striped church of San Pietro, on its rock near La Spezia. The Genoese built it in the 1200s.', 'La chiesa a fasce di San Pietro, sulla sua roccia vicino alla Spezia. La costruirono i genovesi nel Duecento.') } ] },
];
export const ALL = BACKS.flatMap(g => g.backs);
export const backUrl = (id: string) => new URL(`${import.meta.env.BASE_URL}${id === 'originale' ? 'cards/back' : `backs/${id}`}.webp`, document.baseURI).href;
let now = 'originale';
/** Every face-down card takes its picture from here. */
export function useBack(id: string) { now = ALL.some(b => b.id === id) ? id : 'originale'; document.documentElement.style.setProperty('--back', `url("${backUrl(now)}")`); }
export const currentBack = () => backUrl(now);
