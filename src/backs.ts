// The backs of the cards: the 1865 one in several inks, some made from the pack's own pictures, and some about Liguria, from one end of the coast to the other. Made by tools/backs*.py.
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
  { name: tr('Ligurian scenes', 'Scorci di Liguria'), backs: [
    { id: 'boccadasse', name: 'Boccadasse', note: tr('The little harbor, and its reflection.', 'Il porticciolo e il suo riflesso.') },
    { id: 'facciata', name: 'Facciata', note: tr('Many Ligurian houses have painted fronts, where even the window frames are done with a brush.', 'Molte case liguri hanno la facciata dipinta, dove anche le cornici delle finestre sono fatte con il pennello.') },
    { id: 'jeans', name: 'Jeans', note: tr('Genoa made a sturdy blue cloth. Its French name, Gênes, gave us the word jeans.', 'Genova produceva una robusta tela blu. Dal suo nome francese, Gênes, viene la parola jeans.') },
    { id: 'mezzaro', name: 'Mezzaro', note: tr('The big flowered shawl of Genoa, printed with wooden blocks like these cards. Its favorite picture was a great tree.', 'Il grande scialle fiorito di Genova, stampato con matrici di legno come queste carte. Il motivo preferito era un grande albero.') },
    { id: 'ardesia', name: 'Ardesia', note: tr('Slate, the dark stone of Ligurian roofs.', 'La pietra scura dei tetti liguri.') },
    { id: 'portovenere', name: 'Portovenere', note: tr('The striped church of San Pietro, on its rock near La Spezia. The Genoese built it in the 1200s.', 'La chiesa a fasce di San Pietro, sulla sua roccia vicino alla Spezia. La costruirono i genovesi nel Duecento.') } ] },
  { name: tr('Cinque Terre and Levanto', 'Cinque Terre e Levanto'), backs: [
    { id: 'monterosso', name: 'Monterosso', note: tr('The village with the big beach, seen from the air.', 'Il paese con la spiaggia grande, visto dall’alto.') },
    { id: 'vernazza', name: 'Vernazza', note: tr('The castle, the harbor, and the bell tower of Santa Margherita.', 'Il castello, il porticciolo e il campanile di Santa Margherita.') },
    { id: 'corniglia', name: 'Corniglia', note: tr('The only one of the five that isn’t on the water. From the station, a zigzag of nearly 400 steps climbs to it.', 'L’unico dei cinque che non è sul mare. Dalla stazione ci si arriva con una scalinata a zigzag di quasi 400 gradini.') },
    { id: 'manarola', name: 'Manarola', note: tr('At Christmas its hill fills with figures made of lights, a tradition begun in 1961 by Mario Andreoli, a railwayman.', 'A Natale la collina si riempie di figure fatte di luci, una tradizione iniziata nel 1961 dal ferroviere Mario Andreoli.') },
    { id: 'riomaggiore', name: 'Riomaggiore', note: tr('Tall houses down a narrow valley, and boats pulled up on the ramp.', 'Case alte lungo una valle stretta, e le barche tirate in secca sulla rampa.') },
    { id: 'levanto', name: 'Levanto', note: tr('The rose window of Sant’Andrea, set in white marble and green local stone.', 'Il rosone di Sant’Andrea, fra marmo bianco e pietra verde del posto.') } ] },
  { name: tr('Genoa and both Rivieras', 'Genova e le due Riviere'), backs: [
    { id: 'genova', name: 'Genova', note: tr('The Lanterna, symbol of the city. The lighthouse has looked much like this since it was rebuilt in 1543.', 'La Lanterna, simbolo della città. Il faro ha più o meno questo aspetto da quando fu ricostruito, nel 1543.') },
    { id: 'camogli', name: 'Camogli', note: tr('Houses up to six floors high, with shutters and cornices painted on, and the basilica on its rock.', 'Case alte fino a sei piani, con persiane e cornicioni dipinti, e la basilica sullo scoglio.') },
    { id: 'portofino', name: 'Portofino', note: tr('The harbor, with San Giorgio and Castello Brown on the hill.', 'Il porticciolo, con San Giorgio e il Castello Brown sulla collina.') },
    { id: 'cervo', name: 'Cervo', note: tr('Its church is called dei Corallini, because coral fishers helped pay for it.', 'La sua chiesa è detta dei Corallini, perché la pagarono in gran parte i pescatori di corallo.') },
    { id: 'sanremo', name: 'Sanremo', note: tr('The Russian church, opened in 1913, and the flowers the town is famous for.', 'La chiesa russa, inaugurata nel 1913, e i fiori che hanno reso famosa la città.') },
    { id: 'dolceacqua', name: 'Dolceacqua', note: tr('Monet painted this bridge in 1884, and called it a jewel of lightness.', 'Monet dipinse questo ponte nel 1884, e lo definì un gioiello di leggerezza.') } ] },
];
export const ALL = BACKS.flatMap(g => g.backs);
export const backUrl = (id: string) => new URL(`${import.meta.env.BASE_URL}${id === 'originale' ? 'cards/back' : `backs/${id}`}.webp`, document.baseURI).href;
let now = 'originale';
/** Every face-down card takes its picture from here. */
export function useBack(id: string) { now = ALL.some(b => b.id === id) ? id : 'originale'; document.documentElement.style.setProperty('--back', `url("${backUrl(now)}")`); }
export const currentBack = () => backUrl(now);
