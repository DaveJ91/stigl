import type { DailyPuzzle, StiglQuestion } from "../types/game";
import { WEEK1_PUZZLES } from "./puzzles-week1";
import { WEEK2_PUZZLES } from "./puzzles-week2";
import { WEEK3_PUZZLES } from "./puzzles-week3";
import {
  PUZZLE_TITLES_EN,
  QUESTION_TRANSLATIONS_EN,
} from "./puzzle-translations-en";
import { BAVARIA_ROUTES } from "./routes";

function attachTranslations(puzzles: DailyPuzzle[]): DailyPuzzle[] {
  return puzzles.map((p) => ({
    ...p,
    titleEn: p.titleEn ?? PUZZLE_TITLES_EN[p.dayNumber],
    questions: p.questions.map((q) => {
      const tr = QUESTION_TRANSLATIONS_EN[q.id];
      return {
        ...q,
        promptEn: q.promptEn ?? tr?.promptEn,
        funFactEn: q.funFactEn ?? tr?.funFactEn,
      };
    }),
  }));
}

export const DAILY_PUZZLES: DailyPuzzle[] = attachTranslations([
  ...WEEK1_PUZZLES,
  ...WEEK2_PUZZLES,
  ...WEEK3_PUZZLES,
]);

export const ALL_QUESTIONS: StiglQuestion[] = DAILY_PUZZLES.flatMap(
  (p) => p.questions
);

export function getPuzzleByDayNumber(dayNumber: number): DailyPuzzle {
  return (
    DAILY_PUZZLES.find((p) => p.dayNumber === dayNumber) ?? DAILY_PUZZLES[0]
  );
}

/**
 * Generates a fresh 7-stage Random Mix tour drawing varied categories across all 147 questions.
 */
export function createRandomMixPuzzle(): DailyPuzzle {
  const byCategory = new Map<string, StiglQuestion[]>();
  for (const q of ALL_QUESTIONS) {
    const arr = byCategory.get(q.category) ?? [];
    arr.push(q);
    byCategory.set(q.category, arr);
  }

  const categories = Array.from(byCategory.keys()).sort(
    () => Math.random() - 0.5
  );
  const picked: StiglQuestion[] = [];
  const usedIds = new Set<string>();

  for (const cat of categories) {
    if (picked.length >= 7) break;
    const pool = byCategory.get(cat) ?? [];
    if (pool.length > 0) {
      const q = pool[Math.floor(Math.random() * pool.length)];
      picked.push(q);
      usedIds.add(q.id);
    }
  }

  // Fallback fill if needed
  const remaining = ALL_QUESTIONS.filter((q) => !usedIds.has(q.id)).sort(
    () => Math.random() - 0.5
  );
  while (picked.length < 7 && remaining.length > 0) {
    picked.push(remaining.pop()!);
  }

  const routeIds = Object.keys(BAVARIA_ROUTES);
  const routeId = routeIds[Math.floor(Math.random() * routeIds.length)];

  return {
    dayNumber: 0,
    title: "Zufalls-Tour quer durch Bayern",
    titleEn: "Random Mix Across Bavaria",
    routeId,
    isRandomMix: true,
    questions: picked,
  };
}
