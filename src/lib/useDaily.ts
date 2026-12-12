import { useEffect, useMemo } from 'react';
import { activity } from './activity';
import { buildDaily, dailyHistory, dailyStore, dailyStreak, planBasis, planLen, startStore, progressOf, upgradeStarter, weekDots, type DailyPlan } from './daily';
import { buildPlan, currentWeek, dayKey, goalStore, weekdayMon } from './goal';
import { puzzleStats } from './puzzles';
import { useReviewQueue } from './review';
import { buildSkills, type SkillProfile } from './skills';
import { useGameIndex } from './storage';
import type { ProfileData } from './useProfile';

export interface DailyState {
  plan: DailyPlan;
  progress: number[];
  done: number;
  minutes: number;
  streak: number;
  week: (0 | 1 | 2 | null)[];
  fromGoal: boolean;
}

/** Skill profile from the loaded games (memoised per data load). */
export function useSkills(data: ProfileData | null): SkillProfile | null {
  return useMemo(() => (data ? buildSkills(data.games, data.profile) : null), [data]);
}

/** Today's plan: built once a day from the user's games (or the Elo goal's weekly plan) and tracked live. */
export function useDaily(data: ProfileData | null, skills: SkillProfile | null): DailyState | null {
  const stored = dailyStore.use();
  const acts = activity.use();
  const puzzles = puzzleStats.use();
  const index = useGameIndex();
  const goal = goalStore.use();
  const hist = dailyHistory.use();
  const len = planLen.use();
  const level = startStore.use()?.level;
  const queue = useReviewQueue(data);
  const today = dayKey();

  const goalItems = useMemo(() => {
    if (!goal || !data?.profile) return undefined;
    const p = buildPlan(goal, data.profile, puzzles.rating, data.drills.length > 0);
    return p.weeks[currentWeek(goal) - 1]?.days[weekdayMon()];
    // the goal's plan for the day only depends on these
  }, [goal?.target, goal?.start, goal?.weeks, goal?.minutes, data, today]);

  const fresh = stored?.day === today ? stored : null;
  const progress = fresh ? progressOf(fresh.items, { acts, puzzles, index, manual: fresh.manual }) : null;
  const touched = !!progress?.some((x) => x > 0);

  // (re)build: a new day, a new length, or new games / goal while nothing has been done yet
  useEffect(() => {
    if (!data || !queue) return;
    const basis = planBasis(data.games, goalItems, len);
    if (fresh && fresh.basis === basis) return;
    const next = buildDaily({ games: data.games, profile: data.profile, skills, due: queue.length, puzzles, goalItems, len });
    // a chosen length always applies; done work carries over by item id
    if (fresh && touched && (fresh.len ?? 20) === len) {
      // started plans stay as they are for the day, except the starter plan once the first games are in
      const up = upgradeStarter(fresh, next, progress!);
      if (up) dailyStore.set(() => up);
      return;
    }
    dailyStore.set(() => (fresh ? { ...next, manual: fresh.manual } : next));
    // puzzles is read at build time only
  }, [data, skills, goalItems, fresh?.basis, fresh?.day, touched, len, level, !queue]);

  const done = progress && fresh ? progress.filter((x, i) => x >= fresh.items[i].target).length : 0;
  const total = fresh?.items.length ?? 0;
  useEffect(() => {
    if (!fresh || !total) return;
    const h = hist[today];
    if (h && h[0] === done && h[1] === total) return;
    dailyHistory.set((x) => ({ ...x, [today]: [done, total] }));
  }, [done, total, today, fresh, hist]);

  if (!fresh || !progress) return null;
  return {
    plan: fresh,
    progress,
    done,
    minutes: fresh.items.reduce((s, it) => s + it.minutes, 0),
    streak: dailyStreak(hist, goal),
    week: weekDots(hist, goal),
    fromGoal: !!goalItems?.length,
  };
}

export function toggleManual(id: string) {
  dailyStore.set((d) => d && { ...d, manual: d.manual.includes(id) ? d.manual.filter((x) => x !== id) : [...d.manual, id] });
}
