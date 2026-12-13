import type { Color } from './chessutil';

export interface RemoteGame {
  source: 'chess.com' | 'lichess';
  pgn: string;
  white: string;
  black: string;
  whiteElo?: number;
  blackElo?: number;
  result: string; // 1-0, 0-1, 1/2-1/2
  end: number; // ms
  timeClass?: string;
  url?: string;
  userColor: Color;
  /** chess.com's own game review accuracy, when the game has been reviewed there. */
  ref?: { w: number; b: number };
}

const TIME_FI: Record<string, string> = {
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Pika',
  daily: 'Kirje',
  classical: 'Klassinen',
  correspondence: 'Kirje',
  ultraBullet: 'Ultrabullet',
};
export const timeClassFi = (t?: string) => (t ? TIME_FI[t] ?? t : '');

export async function fetchChessCom(user: string, max = 40): Promise<RemoteGame[]> {
  const u = encodeURIComponent(user.trim().toLowerCase());
  const r = await fetch(`https://api.chess.com/pub/player/${u}/games/archives`, { cache: 'no-cache' });
  if (r.status === 404) throw new Error(`Chess.com-käyttäjää "${user}" ei löytynyt.`);
  if (!r.ok) throw new Error(`Chess.com vastasi virheellä ${r.status}.`);
  const { archives } = (await r.json()) as { archives: string[] };
  const out: RemoteGame[] = [];
  for (const url of [...archives].reverse().slice(0, 3)) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) continue;
    const { games } = (await res.json()) as { games: ChessComGame[] };
    for (const g of games) {
      if (!g.pgn || (g.rules && g.rules !== 'chess')) continue;
      const white = g.white.username;
      const black = g.black.username;
      const result = g.white.result === 'win' ? '1-0' : g.black.result === 'win' ? '0-1' : '1/2-1/2';
      out.push({
        source: 'chess.com', pgn: g.pgn, white, black, whiteElo: g.white.rating, blackElo: g.black.rating,
        result, end: g.end_time * 1000, timeClass: g.time_class, url: g.url,
        userColor: white.toLowerCase() === user.trim().toLowerCase() ? 'w' : 'b',
        ref: g.accuracies ? { w: g.accuracies.white, b: g.accuracies.black } : undefined,
      });
    }
    if (out.length >= max) break;
  }
  return out.sort((a, b) => b.end - a.end).slice(0, max);
}

interface ChessComGame {
  url: string;
  pgn?: string;
  end_time: number;
  time_class: string;
  rules?: string;
  accuracies?: { white: number; black: number };
  white: { username: string; rating: number; result: string };
  black: { username: string; rating: number; result: string };
}

export async function fetchLichess(user: string, max = 40): Promise<RemoteGame[]> {
  const u = encodeURIComponent(user.trim());
  const r = await fetch(`https://lichess.org/api/games/user/${u}?max=${max}&pgnInJson=true&clocks=true&opening=true`, {
    headers: { Accept: 'application/x-ndjson' }, cache: 'no-cache',
  });
  if (r.status === 404) throw new Error(`Lichess-käyttäjää "${user}" ei löytynyt.`);
  if (!r.ok) throw new Error(`Lichess vastasi virheellä ${r.status}.`);
  const text = await r.text();
  const out: RemoteGame[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const g = JSON.parse(line) as LichessGame;
    if (!g.pgn || g.variant !== 'standard' || g.status === 'aborted' || g.status === 'noStart') continue;
    const white = g.players.white.user?.name ?? 'Anonyymi';
    const black = g.players.black.user?.name ?? 'Anonyymi';
    out.push({
      source: 'lichess', pgn: g.pgn, white, black,
      whiteElo: g.players.white.rating, blackElo: g.players.black.rating,
      result: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2',
      end: g.lastMoveAt ?? g.createdAt, timeClass: g.speed, url: `https://lichess.org/${g.id}`,
      userColor: white.toLowerCase() === user.trim().toLowerCase() ? 'w' : 'b',
    });
  }
  return out;
}

interface LichessGame {
  id: string;
  variant: string;
  status?: string;
  speed: string;
  createdAt: number;
  lastMoveAt?: number;
  winner?: 'white' | 'black';
  pgn?: string;
  players: Record<'white' | 'black', { user?: { name: string }; rating?: number }>;
}

/** Splits pasted text that may contain several PGNs. */
export function splitPgns(text: string): string[] {
  const t = text.replace(/\r/g, '').trim();
  if (!t) return [];
  const parts = t.split(/\n\s*\n(?=\[Event )/);
  return parts.map((p) => p.trim()).filter(Boolean);
}
