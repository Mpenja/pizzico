// Lets the computer think in the background, so that the cards keep moving smoothly meanwhile.
import { type Level, choose } from './ai';
import type { Card, State } from './engine';
import { type Log, type Review, review } from './review';
interface Job { done: (x: never) => void; here: () => unknown; part?: (x: number) => void }
let worker: Worker | null = null, broken = false, n = 0;
const waiting = new Map<number, Job>();
function start() {
  if (worker || broken) return worker;
  const fail = () => { broken = true; worker?.terminate(); worker = null; for (const [k, w] of waiting) { waiting.delete(k); w.done(w.here() as never); } };
  try {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<{ id: number; done?: unknown; part?: number }>) => { const w = waiting.get(e.data.id); if (e.data.part !== undefined) return w?.part?.(e.data.part); waiting.delete(e.data.id); w?.done(e.data.done as never); };
    worker.onerror = fail;
  } catch { broken = true; }
  return worker;
}
function ask<T>(job: object, here: () => T, part?: (x: number) => void): Promise<T> {
  const w = start(); if (!w) return new Promise(r => setTimeout(() => r(here()), 30));
  return new Promise(done => { const id = ++n; waiting.set(id, { done: done as Job['done'], here, part }); w.postMessage({ id, ...job }); });
}
/** The state should already have its hidden cards shuffled by guess(), so that nothing secret is ever passed on. */
export const think = (s: State, level: Level, ms: number) => ask<Card>({ s, level, ms }, () => choose(s, level, Math.random, ms));
/** The review judges every play by what could be seen at the time, though the whole hand is passed to it. */
export const lookBack = (log: Log, part: (x: number) => void) => ask<Review>({ log }, () => review(log, 0, Math.random, part), part);
