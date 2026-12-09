import { useEffect, useState } from 'react';
import { fetchChessCom, fetchLichess, type RemoteGame } from './import';
import { gameId, useGameIndex, useSettings } from './storage';

const CHECK_KEY = 'ratsu.newGames';
const EVERY = 10 * 60e3;
const RECENT = 14 * 864e5;

/** Games from the last two weeks on Chess.com / Lichess that are not analysed yet. Fetches only the lists, never analyses by itself. */
export function useNewGames(): RemoteGame[] {
  const s = useSettings();
  const index = useGameIndex();
  const [list, setList] = useState<RemoteGame[]>(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CHECK_KEY) ?? 'null');
      return c?.user === s.chesscom + '|' + s.lichess ? c.games : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const user = s.chesscom + '|' + s.lichess;
    if (!s.chesscom && !s.lichess) return;
    let last = 0;
    try {
      const c = JSON.parse(localStorage.getItem(CHECK_KEY) ?? 'null');
      if (c?.user === user) last = c.ts;
    } catch {
      /* first check */
    }
    if (Date.now() - last < EVERY) return;
    let live = true;
    Promise.all([
      s.chesscom ? fetchChessCom(s.chesscom, 10).catch(() => []) : [],
      s.lichess ? fetchLichess(s.lichess, 10).catch(() => []) : [],
    ]).then((ls) => {
      const games = ls.flat().filter((g) => g.end > Date.now() - RECENT).sort((a, b) => b.end - a.end).slice(0, 10);
      try {
        localStorage.setItem(CHECK_KEY, JSON.stringify({ user, ts: Date.now(), games }));
      } catch {
        /* storage full: check again next time */
      }
      if (live) setList(games);
    });
    return () => {
      live = false;
    };
  }, [s.chesscom, s.lichess]);
  const done = new Set(index.map((x) => x.id));
  return list.filter((g) => !done.has(gameId(g.pgn)));
}
