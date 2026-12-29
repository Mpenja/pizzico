import { type Level, choose } from './ai';
import type { State } from './engine';
self.onmessage = (e: MessageEvent<{ id: number; s: State; level: Level; ms: number }>) => {
  const { id, s, level, ms } = e.data; (self as unknown as { postMessage(x: unknown): void }).postMessage({ id, card: choose(s, level, Math.random, ms) });
};
