// Engine power: how hard Stockfish works. Phones default to the battery saver.
import { getSettings } from './storage';

export type Power = 'saasto' | 'normaali' | 'taysi';

export interface PowerProfile {
  /** live analysis: deepest depth, most lines, longest search */
  depth: number;
  multipv: number;
  ms: number;
  /** engines for batch analysis */
  pool: number;
  /** hash table per engine, MB */
  hash: number;
}

const cores = () => (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2;
export const isPhone = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** The power mode in use: the setting, or by device when it is "auto". */
export function powerMode(): Power {
  const p = getSettings().power;
  return p === 'auto' ? (isPhone() ? 'saasto' : 'normaali') : p;
}

export function powerProfile(mode = powerMode()): PowerProfile {
  const c = cores();
  if (mode === 'saasto') return { depth: 16, multipv: 1, ms: 4_000, pool: 1, hash: 16 };
  if (mode === 'normaali') return { depth: 20, multipv: 3, ms: 10_000, pool: Math.max(1, Math.min(4, Math.floor(c / 2))), hash: 32 };
  return { depth: 99, multipv: 3, ms: 20_000, pool: Math.max(1, Math.min(c >= 10 ? 6 : 4, c - 1)), hash: 32 };
}
