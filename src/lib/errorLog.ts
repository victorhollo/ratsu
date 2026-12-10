// Local crash log: errors stay on this device (key without "ratsu." so it never syncs or goes into backups).
const KEY = 'ratsu-errors';
const MAX = 30;

export interface LoggedError {
  t: string;
  msg: string;
  stack?: string;
  at: string;
}

export function errors(): LoggedError[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as LoggedError[];
  } catch {
    return [];
  }
}

export function logError(e: unknown) {
  const err = e instanceof Error ? e : new Error(typeof e === 'string' ? e : JSON.stringify(e));
  const entry: LoggedError = {
    t: new Date().toISOString(),
    msg: err.message.slice(0, 300),
    stack: err.stack?.split('\n').slice(0, 6).join('\n'),
    at: location.hash.split('?')[0] || '#',
  };
  try {
    localStorage.setItem(KEY, JSON.stringify([...errors(), entry].slice(-MAX)));
  } catch {
    // storage full: nothing to do
  }
}

export const clearErrors = () => localStorage.removeItem(KEY);

/** Text to paste into a bug report. */
export function errorReport(): string {
  const list = errors();
  return [
    `Ratsu-virheraportti ${new Date().toISOString()}`,
    `Selain: ${navigator.userAgent}`,
    `Virheitä: ${list.length}`,
    ...list.map((e) => `\n[${e.t}] ${e.at}\n${e.msg}${e.stack ? `\n${e.stack}` : ''}`),
  ].join('\n');
}

export function installErrorLog() {
  window.addEventListener('error', (e) => logError(e.error ?? e.message));
  window.addEventListener('unhandledrejection', (e) => logError(e.reason));
}
