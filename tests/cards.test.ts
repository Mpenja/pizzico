import { describe, expect, it } from 'vitest';
import { cardId } from '../src/engine';
import { HIDDEN, INFO, SOURCES, STORIES, SUIT_NOTES, TERMS } from '../src/cards-data';
const texts = [...Object.values(INFO).flatMap(i => [i.look, i.tale ?? '']), ...SUIT_NOTES, ...STORIES.flatMap(s => s.parts.flatMap(p => ('p' in p ? [p.p] : [])))];
describe('Meet the Cards', () => {
  it('has a page for all 78 cards', () => expect(Object.keys(INFO).sort()).toEqual(Array.from({ length: 78 }, (_, c) => cardId(c)).sort()));
  it('names a source for every piece of history', () => { for (const [id, i] of Object.entries(INFO)) { expect(!!i.tale, id).toBe(!!i.src?.length); for (const s of i.src ?? []) expect(SOURCES[s], id).toBeTruthy(); } for (const s of STORIES) expect(s.src.length).toBeGreaterThan(0); });
  it('tells a story for every trump and ace', () => { for (let n = 0; n <= 21; n++) expect(INFO[`t${n}`]!.tale).toBeTruthy(); for (const s of 'dcsb') expect(INFO[`${s}1`]!.tale).toBeTruthy(); });
  it('explains every term it marks', () => { for (const t of texts) for (const m of t.matchAll(/\{([^}]+)\}/g)) expect(TERMS[m[1]!], m[1]).toBeTruthy(); });
  it('uses every source and links safely', () => { const used = new Set([...Object.values(INFO).flatMap(i => i.src ?? []), ...STORIES.flatMap(s => s.src)]); expect([...used].sort()).toEqual(Object.keys(SOURCES).sort()); for (const [, u] of Object.values(SOURCES)) expect(u).toMatch(/^https:\/\//); });
  it('mentions the hidden name on exactly the cards that have it', () => { for (const [id, i] of Object.entries(INFO)) expect(/SOLESI\b/.test(i.look), id).toBe(HIDDEN.includes(id)); });
});
