import type {
  AchievementId,
  CompletedRun,
  Locale,
  PlayerStats,
  RarityTier,
} from "@/types/game";
import { TIER_META } from "@/lib/tiers";
import { evaluateNewAchievements } from "@/lib/gamification";

const RUNS_KEY = "stigl_v1_runs";
const STATS_KEY = "stigl_v1_stats";
const PREFS_KEY = "stigl_v1_prefs";

export interface UserPrefs {
  gemuetlichMode: boolean;
  locale: Locale;
  soundMuted: boolean;
}

export function getBerlinDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Deterministic daily puzzle index (1..totalDays) from Europe/Berlin date.
 */
export function getTodayDayNumber(totalDays: number, date = new Date()): number {
  const key = getBerlinDateKey(date);
  const [y, m, d] = key.split("-").map(Number);
  const epochDays = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  // Launch anchor: 2026-12-30 = Stigl #1
  const anchor = Math.floor(Date.UTC(2026, 11, 30) / 86_400_000);
  const diff = epochDays - anchor;
  return (((diff % totalDays) + totalDays) % totalDays) + 1;
}

export function getDefaultStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastPlayedDateKey: null,
    totalKm: 0,
    bestKm: 0,
    steinadlerCount: 0,
    wolpertingerCount: 0,
    perfectRuns: 0,
    fastestAnswerMs: null,
    discoveredPois: [],
    unlockedAchievements: [],
    tierHistogram: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  };
}

export function loadRuns(): Record<number, CompletedRun> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(RUNS_KEY);
    return raw ? (JSON.parse(raw) as Record<number, CompletedRun>) : {};
  } catch {
    return {};
  }
}

export function loadStats(): PlayerStats {
  if (typeof window === "undefined") return getDefaultStats();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    return raw
      ? { ...getDefaultStats(), ...(JSON.parse(raw) as Partial<PlayerStats>) }
      : getDefaultStats();
  } catch {
    return getDefaultStats();
  }
}

export function loadPrefs(): UserPrefs {
  if (typeof window === "undefined") {
    return { gemuetlichMode: false, locale: "de", soundMuted: false };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { gemuetlichMode: false, locale: "de", soundMuted: false };
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      gemuetlichMode: Boolean(parsed.gemuetlichMode),
      locale: parsed.locale === "en" ? "en" : "de",
      soundMuted: Boolean(parsed.soundMuted),
    };
  } catch {
    return { gemuetlichMode: false, locale: "de", soundMuted: false };
  }
}

export function savePrefs(prefs: UserPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function isYesterday(prevKey: string, currKey: string): boolean {
  const [py, pm, pd] = prevKey.split("-").map(Number);
  const [cy, cm, cd] = currKey.split("-").map(Number);
  const prevMs = Date.UTC(py, pm - 1, pd);
  const currMs = Date.UTC(cy, cm - 1, cd);
  return currMs - prevMs === 86_400_000;
}

export function saveCompletedRun(run: CompletedRun): {
  stats: PlayerStats;
  newlyUnlocked: AchievementId[];
} {
  const runs = loadRuns();
  const alreadyCompleted = !run.isRandomMix && Boolean(runs[run.dayNumber]);
  if (!run.isRandomMix) {
    runs[run.dayNumber] = run;
  }

  const stats = loadStats();
  if (!alreadyCompleted) {
    stats.gamesPlayed += 1;
    stats.totalKm += run.totalKm;
    stats.bestKm = Math.max(stats.bestKm, run.totalKm);

    if (stats.lastPlayedDateKey === run.dateKey) {
      stats.currentStreak = Math.max(1, stats.currentStreak);
    } else if (
      stats.lastPlayedDateKey &&
      isYesterday(stats.lastPlayedDateKey, run.dateKey)
    ) {
      stats.currentStreak += 1;
    } else {
      stats.currentStreak = 1;
    }
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    stats.lastPlayedDateKey = run.dateKey;

    if (run.stages.length === 7 && run.stages.every((s) => s.tier > 0)) {
      stats.perfectRuns += 1;
    }

    for (const s of run.stages) {
      stats.tierHistogram[s.tier] = (stats.tierHistogram[s.tier] ?? 0) + 1;
      if (s.tier === 6) stats.steinadlerCount += 1;
      if (s.tier > 0 && s.answerTimeMs !== undefined) {
        stats.fastestAnswerMs =
          stats.fastestAnswerMs === null
            ? s.answerTimeMs
            : Math.min(stats.fastestAnswerMs, s.answerTimeMs);
      }
    }
    if (run.earnedWolpertinger) {
      stats.wolpertingerCount += 1;
    }
  }

  const newlyUnlocked = evaluateNewAchievements(run, stats);
  if (newlyUnlocked.length > 0) {
    stats.unlockedAchievements = Array.from(
      new Set([...(stats.unlockedAchievements ?? []), ...newlyUnlocked])
    );
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RUNS_KEY, JSON.stringify(runs));
      window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }
  return { stats, newlyUnlocked };
}

export function recordDiscoveredPoi(poiId: string): {
  stats: PlayerStats;
  isNew: boolean;
  unlockedExplorer: boolean;
} {
  const stats = loadStats();
  const prev = new Set(stats.discoveredPois ?? []);
  const isNew = !prev.has(poiId);
  let unlockedExplorer = false;

  if (isNew) {
    prev.add(poiId);
    stats.discoveredPois = Array.from(prev);
    const ach = new Set(stats.unlockedAchievements ?? []);
    if (stats.discoveredPois.length >= 5 && !ach.has("map_explorer")) {
      ach.add("map_explorer");
      stats.unlockedAchievements = Array.from(ach);
      unlockedExplorer = true;
    }
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
      } catch {
        // ignore
      }
    }
  }
  return { stats, isNew, unlockedExplorer };
}

export function buildShareText(
  run: CompletedRun,
  checkpointName: string,
  streak: number,
  locale: Locale = "de"
): string {
  const emojis = run.stages
    .map((s) => TIER_META[s.tier as RarityTier].emoji)
    .join(" ");
  const eagles = run.stages.filter((s) => s.tier === 6).length;
  const extras: string[] = [];

  if (locale === "en") {
    if (streak > 0)
      extras.push(`🔥 Streak: ${streak} ${streak === 1 ? "day" : "days"}`);
    if (eagles > 0) extras.push(`🦅 ${eagles}× Golden Eagle`);
    if (run.earnedWolpertinger) extras.push(`🦌 Wolpertinger`);

    const label = run.isRandomMix ? "Stigl Random Mix" : `Stigl #${run.dayNumber}`;
    return [
      `⛰️ ${label} — ${run.totalKm} km (${checkpointName})`,
      emojis,
      extras.join(" · "),
      run.gemuetlichMode ? "🌿 Relaxed Mode" : "⏱️ 25s Timer",
      "https://davej91.github.io/stigl/",
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (streak > 0)
    extras.push(`🔥 Serie: ${streak} ${streak === 1 ? "Tag" : "Tage"}`);
  if (eagles > 0) extras.push(`🦅 ${eagles}× Steinadler`);
  if (run.earnedWolpertinger) extras.push(`🦌 Wolpertinger`);

  const label = run.isRandomMix ? "Stigl Zufalls-Mix" : `Stigl #${run.dayNumber}`;
  return [
    `⛰️ ${label} — ${run.totalKm} km (${checkpointName})`,
    emojis,
    extras.join(" · "),
    run.gemuetlichMode ? "🌿 Gemütlich-Modus" : "⏱️ 25s-Modus",
    "https://davej91.github.io/stigl/",
  ]
    .filter(Boolean)
    .join("\n");
}
