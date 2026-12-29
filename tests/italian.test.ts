import { describe, expect, it } from 'vitest';
import { ENGLISH as LESSONS_EN, ITALIAN as LESSONS_IT } from '../src/lessons';
import { LEZIONI } from '../src/lessons-it';
import { ENGLISH, ITALIAN, HIDDEN } from '../src/cards-data';
import { STORIE, TESTI } from '../src/cards-it';
import { LANG } from '../src/lang';
const FOREIGN = /\b(the|you|your|and|with|cards?|trick|trumps?|from|this|that|which)\b/i, QUOTED = /«trump»/;
/** Every number in a text, so that a slip of the pen in one language shows up. */
const nums = (s: string) => (s.match(/\d+/g) ?? []).sort().join();
describe('the Italian version', () => {
  it('is not used unless asked for', () => expect(LANG).toBe('en'));
  it('has every lesson, step for step, with an answer for each card', () => {
    expect(Object.keys(LEZIONI)).toEqual(LESSONS_EN.map(l => l.id));
    LESSONS_EN.forEach((l, i) => { const m = LESSONS_IT[i]!; expect(LEZIONI[l.id]!.steps, l.id).toHaveLength(l.steps.length); l.steps.forEach((s, j) => { const x = m.steps[j]!, at = `${l.id} ${j + 1}`; expect(!!x.big && !!x.text, at).toBe(true); expect(!!x.note, at).toBe(!!s.note); expect(!!x.ask?.yes, at).toBe(!!s.ask); expect(Object.keys(x.ask?.no ?? {}).sort(), at).toEqual(Object.keys(s.ask?.no ?? {}).sort()); expect(x.ask?.right).toEqual(s.ask?.right); }); });
  });
  it('has every card, story, note, term and source', () => {
    expect(Object.keys(TESTI).sort()).toEqual(Object.keys(ENGLISH.info).sort());
    for (const [id, e] of Object.entries(ENGLISH.info)) { const i = ITALIAN.info[id]!; expect(!!i.look, id).toBe(true); expect(!!i.tale, id).toBe(!!e.tale); expect(/SOLESI\b/.test(i.look), id).toBe(HIDDEN.includes(id)); if (e.tale) expect(nums(i.tale!), id).toBe(nums(e.tale)); }
    for (const s of ENGLISH.stories) { const w = STORIE[s.id]!; expect(w.text, s.id).toHaveLength(s.parts.filter(p => 'p' in p || ('show' in p && p.note)).length); }
    for (const [k, [name, u]] of Object.entries(ITALIAN.sources)) { expect(name, k).toBeTruthy(); expect(u).toMatch(/^https:\/\//); }
    expect(ITALIAN.notes).toHaveLength(4);
  });
  it('explains every term it marks', () => { const all = JSON.stringify([ITALIAN.info, ITALIAN.stories]); for (const m of all.matchAll(/\{([^{}":]+)\}/g)) expect(ITALIAN.terms[m[1]!.split('|').at(-1)!], m[1]).toBeTruthy(); });
  it('leaves nothing in English, and uses proper apostrophes', () => {
    const texts = [...LESSONS_IT.flatMap(l => [l.name, l.about, ...l.steps.flatMap(s => [s.big, s.text, s.note ?? '', s.ask?.yes ?? '', ...Object.values(s.ask?.no ?? {})])]), ...Object.values(ITALIAN.info).flatMap(i => [i.look, i.tale ?? '']), ...Object.values(ITALIAN.terms), ...ITALIAN.notes, ...Object.values(STORIE).flatMap(s => [s.name, s.about, ...s.text])];
    for (const t of texts) { expect(t.replace(QUOTED, '')).not.toMatch(FOREIGN); expect(t).not.toMatch(/'|\b(perche|piu|puo|cosi|gia)\b| {2}/); }
  });
});
