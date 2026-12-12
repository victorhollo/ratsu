// Course and endgame data behind the review queue; loaded on demand so the start page stays small.
import { COURSES, courseById } from '../data/openingCourses';
import { endgameById } from '../data/endgames';
import { backfillLineCards } from './courses';
import { repCard } from './repertoire';

/** Lines must still exist in the courses; puzzles are checked when the session loads them. */
export function validKey(k: string): boolean {
  if (k[0] === 'r') return !!repCard(k);
  if (k[0] === 'e') return !!endgameById(k.slice(2));
  if (k[0] !== 'l') return k[0] === 'p';
  const [, c, l] = k.split(':');
  return !!courseById(c)?.lines.some((x) => x.id === l);
}

export const backfill = () => backfillLineCards(COURSES);
