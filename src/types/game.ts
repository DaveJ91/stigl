export type RarityTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type QuestionCategory =
  | "München & Stadtteile"
  | "Seen, Gipfel & Almen"
  | "Orte, Schlösser & Regionen"
  | "Biergärten, Brauereien & Wirtshaus"
  | "Dialekt, Brauchtum & Feste"
  | "Sport, Berge & Vereine"
  | "Film, Musik & Alltag";

export interface AnswerEntry {
  label: string;
  aliases?: string[];
  tier: Exclude<RarityTier, 0>;
}

export interface StiglQuestion {
  id: string;
  category: QuestionCategory;
  prompt: string;
  hint?: string;
  funFact: string;
  stripPrefixes?: boolean;
  answers: AnswerEntry[];
}

export interface DailyPuzzle {
  dayNumber: number;
  title: string;
  routeId: string;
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
}

export interface BavariaRoute {
  id: string;
  name: string;
  subtitle: string;
  maxKm: number;
  waypoints: [number, number][]; // [lat, lon]
  checkpoints: RouteCheckpoint[];
}

export interface StageResult {
  questionId: string;
  category: QuestionCategory;
  prompt: string;
  userInput: string;
  matchedLabel: string | null;
  tier: RarityTier;
  distanceKm: number;
  timedOut: boolean;
  skipped: boolean;
  attempts: number;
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
}

export interface PlayerStats {
  gamesPlayed: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedDateKey: string | null;
  totalKm: number;
  bestKm: number;
  steinadlerCount: number;
  wolpertingerCount: number;
  tierHistogram: Record<RarityTier, number>;
}
