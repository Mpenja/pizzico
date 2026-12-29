// The end of a match, at Boccadasse. After a win the fishing boats come home with their lanterns lit; after a loss they stay out in the fog.
import { tr } from './lang';
import { h, svg } from './ui';
const INK = '#0e1a36';
const boat = (hull: string, stripe: string) => `<path d="M-46 0H46L34 24H-32z" fill="${hull}"/><path d="M-41 7H41L38 14H-37z" fill="${stripe}"/><path d="M6 0V-50" fill="none"/><path d="M6 -48C26 -40 34 -22 36 -6H6z" fill="#e6dcbc"/><path d="M-30 0V-22" fill="none"/>`;
const lantern = '<circle cx="-30" cy="-28" r="24" class="halo"/><rect x="-35" y="-35" width="10" height="13" rx="2" fill="#ffd968"/>';
const star = (x: number, y: number, r: number) => { let d = ''; for (let i = 0; i < 12; i++) { const a = Math.PI * i / 6 - Math.PI / 2, k = i % 2 ? r * 0.42 : r; d += `${i ? 'L' : 'M'}${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}z"/>`; };
const HOUSES: [number, number, number, string, string][] = [[-120, 62, 96, '#8fb0b4', '#2a3b5c'], [-58, 58, 128, '#d9c15a', '#37415e'], [0, 54, 104, '#d9c15a', '#333d5b'], [54, 50, 136, '#b8503f', '#2b2f4e'], [104, 62, 110, '#e6dcbc', '#3c4664'], [166, 48, 150, '#d08a5c', '#2f3452'], [214, 60, 120, '#8fb0b4', '#293a5a'], [274, 54, 142, '#d9c15a', '#363f5d'], [328, 64, 102, '#b8503f', '#2b2e4c'], [392, 60, 132, '#e6dcbc', '#3b4562'], [452, 58, 98, '#d08a5c', '#2f3350']];
function houses(win: boolean) {
  let out = '', n = 0;
  for (const [x, w, t, day, night] of HOUSES) {
    out += `<path d="M${x} 470V${470 - t}H${x + w}V470z" fill="${win ? day : night}"/><path d="M${x - 4} ${470 - t}L${x + w / 2} ${456 - t}L${x + w + 4} ${470 - t}z" fill="${win ? '#8c3226' : '#242a48'}"/>`;
    for (let r = 0; r < Math.floor((t - 34) / 32); r++) for (let c = 0; c < 2; c++) { const lit = win ? (n * 7 + r * 3 + c * 5) % 4 !== 0 : (n * 5 + r * 3 + c) % 9 === 0; out += `<rect x="${x + w * (c ? 0.62 : 0.2)}" y="${470 - t + 16 + r * 32}" width="10" height="15" fill="${lit ? '#ffdf7a' : '#1b2a4a'}" stroke-width="1.4"/>`; }
    n++;
  }
  return out;
}
function scene(win: boolean) {
  const sky = win ? '#1b2f66' : '#39445f', sea = win ? '#1f4a5c' : '#42566a', line = win ? '#6fa3ab' : '#7c8da0';
  const waves = [500, 540, 588, 640, 700, 770].map((y, i) => `<path d="M${-140 + (i * 53) % 90} ${y}q14-6 28 0t28 0M${40 + (i * 71) % 110} ${y + 13}q14-6 28 0t28 0M${230 + (i * 47) % 90} ${y - 5}q14-6 28 0t28 0M${400 + (i * 31) % 60} ${y + 9}q14-6 28 0t28 0"/>`).join('');
  const boats = win
    ? [[80, 546, 1, '#e6dcbc', '#a93a2c', 'b1'], [314, 572, 1.08, '#8fb0b4', '#e6dcbc', 'b2'], [196, 624, 1.2, '#d9c15a', '#22386a', 'b3']]
    : [[300, 520, 0.42, '#8a94a4', '#6d7787', 'o1'], [120, 531, 0.5, '#8a94a4', '#6d7787', 'o2'], [222, 512, 0.34, '#97a0ae', '#7a8494', 'o3']];
  return `<svg class="shore" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${win ? tr('Boccadasse at night. The windows are lit, the moon is out, and three fishing boats come home with their lanterns burning.', 'Boccadasse di notte. Le finestre sono accese, in cielo c’è la luna e tre barche da pesca tornano a casa con le lanterne accese.') : tr('Boccadasse in the fog. The houses are dark and the fishing boats are still far out at sea.', 'Boccadasse nella nebbia. Le case sono buie e le barche da pesca sono ancora lontane, al largo.')}">
<rect x="-400" width="1190" height="480" fill="${sky}"/>
${win ? `<g fill="#f3ead3" class="stars">${[[34, 262, 6], [22, 206, 4], [58, 296, 4], [112, 282, 5], [216, 288, 4], [262, 276, 5], [376, 282, 4.5], [-60, 220, 5], [-120, 290, 4], [450, 230, 5], [500, 290, 4]].map(s => star(...(s as [number, number, number]))).join('')}</g>` : ''}
${win ? `<circle cx="336" cy="234" r="50" fill="#f3e296" opacity=".16"/><circle cx="336" cy="234" r="42" fill="#f3e296" opacity=".22"/><image href="${import.meta.env.BASE_URL}cards/moon.webp" x="300" y="198" width="72" height="72"/>` : ''}
<g stroke="${INK}" stroke-width="2" stroke-linejoin="round">${houses(win)}</g>
<path d="M-400 468H790V540H-400z" fill="${win ? '#b9ab84' : '#6c7180'}" stroke="${INK}" stroke-width="2"/>
<path d="M-400 492q100 12 200 4t200 5 200-5 200 5 190-4V900H-400z" fill="${sea}"/>
${win ? '<g class="glint" fill="#e9d98a"><path d="M172 508h46l-6 5h-34zM180 526h32l-5 5h-22zM168 545h54l-8 5h-38z"/></g>' : ''}
<g fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round">${waves}</g>
${boats.map(([x, y, k, a, b, c]) => `<g transform="translate(${x} ${y})"><g class="${c}"><g transform="scale(${k})" stroke="${win ? INK : '#5d6778'}" stroke-width="2" stroke-linejoin="round">${boat(String(a), String(b))}${win ? lantern : ''}</g></g></g>`).join('')}
${win ? '' : '<g class="fog" fill="#c9cfd8"><ellipse class="f1" cx="120" cy="420" rx="330" ry="34"/><ellipse class="f2" cx="300" cy="505" rx="360" ry="26"/><ellipse class="f3" cx="60" cy="350" rx="260" ry="26"/><ellipse class="f1" cx="250" cy="560" rx="320" ry="20"/></g>'}
</svg>`;
}
export function farewell(win: boolean, mine: number, its: number, on: () => void): HTMLElement {
  const title = win ? 'Hai vinto!' : 'Hai perso', go = h('button', { class: `big ${win ? 'main' : 'paper'}`, 'data-points': '1', on }, tr('See the points', 'Vedi i punti'));
  const e = h('section', { class: `farewell ${win ? 'won' : 'lost'}`, role: 'dialog', 'aria-label': win ? tr('You win', 'Hai vinto') : tr('The computer wins', 'Vince il computer') }, svg(scene(win)),
    h('div', { class: 'words' }, h('h1', { lang: 'it' }, title), h('p', {}, win ? tr(`You win, ${mine} to ${its}.`, `${mine} a ${its} per te.`) : tr(`The computer wins, ${its} to ${mine}.`, `${its} a ${mine} per il computer.`)), h('p', { class: 'fair' }, win ? tr('The boats are home.', 'Le barche sono tornate a casa.') : tr('The boats are still out. Tomorrow is another day.', 'Le barche sono ancora al largo. Domani è un altro giorno.'))), go);
  return e;
}
