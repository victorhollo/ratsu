import { useEffect, useState } from 'react';
import { buildProfile, dueDrills, mistakeDrills, type MistakeDrill, type Profile } from './coach';
import { loadAllGames, useGameIndex, type StoredGame } from './storage';

export interface ProfileData {
  games: StoredGame[];
  profile: Profile | null;
  drills: MistakeDrill[];
  due: MistakeDrill[];
}

/** Loads analysed games and derives the coach profile; refreshes when games change. */
export function useProfile(): ProfileData | null {
  const index = useGameIndex();
  const [data, setData] = useState<ProfileData | null>(null);
  // Only a new or removed game reloads: score updates during a background re-grade would restart it endlessly.
  const ids = index.map((g) => g.id).join();
  useEffect(() => {
    let live = true;
    loadAllGames(60).then((games) => {
      if (!live) return;
      const drills = mistakeDrills(games);
      setData({ games, profile: buildProfile(games), drills, due: dueDrills(drills) });
    });
    return () => {
      live = false;
    };
  }, [ids]);
  return data;
}
