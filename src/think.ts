// Lets the computer think in the background, so that the cards keep moving smoothly meanwhile.
import { type Level, choose } from './ai';
import type { Card, State } from './engine';
let worker: Worker | null = null, broken = false, n = 0;
const waiting = new Map<number, { done: (c: Card) => void; here: () => Card }>();
function start() {
  if (worker || broken) return worker;
  const fail = () => { broken = true; worker?.terminate(); worker = null; for (const [k, w] of waiting) { waiting.delete(k); w.done(w.here()); } };
  try {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<{ id: number; card: Card }>) => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); w?.done(e.data.card); };
    worker.onerror = fail;
  } catch { broken = true; }
  return worker;
}
/** The state should already have its hidden cards shuffled by guess(), so that nothing secret is ever passed on. */
export function think(s: State, level: Level, ms: number): Promise<Card> {
  const here = () => choose(s, level, Math.random, ms), w = start();
  if (!w) return Promise.resolve(here());
  return new Promise(done => { const id = ++n; waiting.set(id, { done, here }); w.postMessage({ id, s, level, ms }); });
}
