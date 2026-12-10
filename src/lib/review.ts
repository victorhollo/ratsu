// Today's review queue as a hook: due cards of all types, refreshed whenever a card is graded.
import { useEffect, useMemo, useState } from 'react';
import { COURSES, courseById } from '../data/openingCourses';
import { backfillLineCards } from './courses';
import { repCard } from './repertoire';
import { endgameById } from '../data/endgames';
import { buildQueue, migrateDrills, srsStore } from './srs';
import type { ProfileData } from './useProfile';

/** Lines must still exist in the courses; puzzles are checked when the session loads them. */
export function validKey(k: string): boolean {
  if (k[0] === 'r') return !!repCard(k);
  if (k[0] === 'e') return !!endgameById(k.slice(2));
  if (k[0] !== 'l') return k[0] === 'p';
  const [, c, l] = k.split(':');
  return !!courseById(c)?.lines.some((x) => x.id === l);
}

export function useReviewQueue(data: ProfileData | null): string[] | null {
  const state = srsStore.use();
  const [ready, setReady] = useState(false);
  // after the first render, so a sync at start-up has already brought the other device's queue
  useEffect(() => {
    migrateDrills();
    backfillLineCards(COURSES);
    setReady(true);
  }, []);
  return useMemo(
    () => (data && ready ? buildQueue({ mistakes: data.drills.map((d) => 'm:' + d.key), valid: validKey, state }) : null),
    [data, ready, state],
  );
}
