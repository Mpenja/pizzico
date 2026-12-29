import { type Level, choose } from './ai';
import type { State } from './engine';
import { type Log, review } from './review';
type Job = { id: number; s: State; level: Level; ms: number } | { id: number; log: Log };
const post = (x: unknown) => (self as unknown as { postMessage(x: unknown): void }).postMessage(x);
self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data;
  if ('log' in j) post({ id: j.id, done: review(j.log, 0, Math.random, part => post({ id: j.id, part })) }); else post({ id: j.id, done: choose(j.s, j.level, Math.random, j.ms) });
};
