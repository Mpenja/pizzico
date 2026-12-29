import { existsSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ALL, BACKS } from '../src/backs';
it('every back has a name, a note and a picture, and no picture is left over', () => {
  expect(BACKS.map(g => g.backs.length)).toEqual([6, 6, 6, 6, 6]); expect(new Set(ALL.map(b => b.id)).size).toBe(30); expect(ALL[0]!.id).toBe('originale');
  for (const b of ALL) { expect(b.name && b.note).toBeTruthy(); expect(existsSync(b.id === 'originale' ? 'public/cards/back.webp' : `public/backs/${b.id}.webp`), b.id).toBe(true); }
  expect(readdirSync('public/backs').map(f => f.replace('.webp', '')).sort()).toEqual(ALL.slice(1).map(b => b.id).sort());
});
