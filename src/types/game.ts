export type Locale = "de" | "en";

export type RarityTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type QuestionCategory =
  | "München & Stadtteile"
  | "Seen, Gipfel & Almen"
  | "Orte, Schlösser & Regionen"
  | "Biergärten, Brauereien & Wirtshaus"
  | "Dialekt, Brauchtum & Feste"
  | "Sport, Berge & Vereine"
  | "Film, Musik & Alltag"
  | "Pausenhof & Kindheit"
  | "Typisch Bayern-Alltag";

export interface AnswerEntry {
  label: string;
  aliases?: string[];
  tier: Exclude<RarityTier, 0>;
}

export interface StiglQuestion {
  id: string;
  category: QuestionCategory;
  prompt: string;
  promptEn?: string;
  hint?: string;
  funFact: string;
  funFactEn?: string;
  stripPrefixes?: boolean;
  answers: AnswerEntry[];
}

export interface DailyPuzzle {
  dayNumber: number;
  title: string;
  titleEn?: string;
  routeId: string;
  isRandomMix?: boolean;
  questions: StiglQuestion[];
}

export interface RouteCheckpoint {
  name: string;
  region: string;
  km: number;
  lat: number;
  lon: number;
  elevationM: number;
  note: string;
  noteEn?: string;
}

export interface BavariaRoute {
  id: string;
  name: string;
  nameEn?: string;
  subtitle: string;
  maxKm: number;
  waypoints: [number, number][]; // [lat, lon]
  checkpoints: RouteCheckpoint[];
}

export interface StageResult {
  questionId: string;
  category: QuestionCategory;
  prompt: string;
  promptEn?: string;
  userInput: string;
  matchedLabel: string | null;
  tier: RarityTier;
  distanceKm: number;
  timedOut: boolean;
  skipped: boolean;
  attempts: number;
  answerTimeMs?: number;
  usedHint?: boolean;
  boostedBonusKm?: number;
}

export interface CompletedRun {
  dayNumber: number;
  dateKey: string;
  routeId: string;
  totalKm: number;
  maxPossibleKm: number;
  stages: StageResult[];
  earnedWolpertinger: boolean;
  gemuetlichMode: boolean;
  completedAt: string;
  isRandomMix?: boolean;
}

export type AchievementId =
  | "first_tour"
  | "eagle_spotter"
  | "wolpertinger"
  | "lightning_fast"
  | "no_fog"
  | "streak_three"
  | "marathon_500"
  | "map_explorer";

export interface PlayerStats {
  gamesPlayed: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedDateKey: string | null;
  totalKm: number;
  bestKm: number;
  steinadlerCount: number;
  wolpertingerCount: number;
  perfectRuns: number;
  fastestAnswerMs: number | null;
  discoveredPois: string[];
  unlockedAchievements: AchievementId[];
  tierHistogram: Record<RarityTier, number>;
}
