// English or Italian. The choice is made once, when the app starts; changing it starts the app again, which takes no time and loses nothing.
export type Lang = 'en' | 'it';
const KEY = 'pizzico:lang';
function choose(): Lang {
  try { const k = localStorage.getItem(KEY); if (k === 'en' || k === 'it') return k; } catch { /* go by the phone's language */ }
  const l = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language];
  // the first language on the list that the app speaks
  return (l.map(x => x?.slice(0, 2)).find(x => x === 'it' || x === 'en') as Lang | undefined) ?? 'en';
}
export const LANG: Lang = choose();
/** Every text in the app is written in both languages, side by side. */
export const tr = <T,>(en: T, it: T): T => (LANG === 'it' ? it : en);
export function setLang(l: Lang) { if (l === LANG) return; try { localStorage.setItem(KEY, l); } catch { return; } location.reload(); }
