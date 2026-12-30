import type { DailyPuzzle } from "../types/game";
import { WEEK1_PUZZLES } from "./puzzles-week1";
import { WEEK2_PUZZLES } from "./puzzles-week2";

export const DAILY_PUZZLES: DailyPuzzle[] = [
  ...WEEK1_PUZZLES,
  ...WEEK2_PUZZLES,
];

export function getPuzzleByDayNumber(dayNumber: number): DailyPuzzle {
  return (
    DAILY_PUZZLES.find((p) => p.dayNumber === dayNumber) ?? DAILY_PUZZLES[0]
  );
}
