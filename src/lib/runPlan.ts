import type { PlanItem } from './coach';
import { navigate } from './router';

/** Open the page a plan item points to. */
export function runPlan(a: PlanItem['action']) {
  switch (a.kind) {
    case 'puzzles':
      return navigate(a.theme ? `taktiikka/tehtavat?teema=${a.theme}` : 'taktiikka/tehtavat');
    case 'mistakes':
      return navigate('kertaus');
    case 'lesson':
      return navigate(`taktiikka/oppitunti/${a.id}`);
    case 'course':
      return navigate(`avaukset/${a.id}`);
    case 'play':
      return navigate(a.fen ? `pelaa?fen=${encodeURIComponent(a.fen)}${a.color ? `&vari=${a.color}` : ''}` : 'pelaa');
    case 'analyze':
      return navigate('analyysi');
    case 'daily':
      return navigate('taktiikka/paiva');
    case 'rush':
      return navigate('taktiikka/rush');
    case 'review':
      return navigate(`peli/${a.id}${a.ply ? `?siirto=${a.ply}` : ''}`);
  }
}
