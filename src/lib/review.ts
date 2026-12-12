// Today's review queue as a hook: due cards of all types, refreshed whenever a card is graded.
import { useEffect, useMemo, useState } from 'react';
import { buildQueue, migrateDrills, srsStore } from './srs';
import type { ProfileData } from './useProfile';

let keys: Promise<typeof import('./reviewKeys')> | null = null;

export function useReviewQueue(data: ProfileData | null): string[] | null {
  const state = srsStore.use();
  const [valid, setValid] = useState<((k: string) => boolean) | null>(null);
  // after the first render, so a sync at start-up has already brought the other device's queue
  useEffect(() => {
    let live = true;
    keys ??= import('./reviewKeys');
    keys.then((m) => {
      if (!live) return;
      migrateDrills();
      m.backfill();
      setValid(() => m.validKey);
    });
    return () => {
      live = false;
    };
  }, []);
  return useMemo(
    () => (data && valid ? buildQueue({ mistakes: data.drills.map((d) => 'm:' + d.key), valid, state }) : null),
    [data, valid, state],
  );
}
