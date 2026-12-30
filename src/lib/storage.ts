import type { CompletedRun, PlayerStats, RarityTier } from "@/types/game";
import { TIER_META } from "@/lib/tiers";

const RUNS_KEY = "stigl_v1_runs";
const STATS_KEY = "stigl_v1_stats";
const PREFS_KEY = "stigl_v1_prefs";

export interface UserPrefs {
  gemuetlichMode: boolean;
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
    return raw ? { ...getDefaultStats(), ...(JSON.parse(raw) as PlayerStats) } : getDefaultStats();
  } catch {
    return getDefaultStats();
  }
}

export function loadPrefs(): UserPrefs {
  if (typeof window === "undefined") return { gemuetlichMode: false };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as UserPrefs) : { gemuetlichMode: false };
  } catch {
    return { gemuetlichMode: false };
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

export function saveCompletedRun(run: CompletedRun): PlayerStats {
  const runs = loadRuns();
  const alreadyCompleted = Boolean(runs[run.dayNumber]);
  runs[run.dayNumber] = run;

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

    for (const s of run.stages) {
      stats.tierHistogram[s.tier] = (stats.tierHistogram[s.tier] ?? 0) + 1;
      if (s.tier === 6) stats.steinadlerCount += 1;
    }
    if (run.earnedWolpertinger) {
      stats.wolpertingerCount += 1;
    }
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RUNS_KEY, JSON.stringify(runs));
      window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }
  return stats;
}

export function buildShareText(
  run: CompletedRun,
  checkpointName: string,
  streak: number
): string {
  const emojis = run.stages
    .map((s) => TIER_META[s.tier as RarityTier].emoji)
    .join(" ");
  const eagles = run.stages.filter((s) => s.tier === 6).length;
  const extras: string[] = [];
  if (streak > 0) extras.push(`🔥 Serie: ${streak} ${streak === 1 ? "Tag" : "Tage"}`);
  if (eagles > 0) extras.push(`🦅 ${eagles}× Steinadler`);
  if (run.earnedWolpertinger) extras.push(`🦌 Wolpertinger`);

  return [
    `⛰️ Stigl #${run.dayNumber} — ${run.totalKm} km (${checkpointName})`,
    emojis,
    extras.join(" · "),
    run.gemuetlichMode ? "🌿 Gemütlich-Modus" : "⏱️ 25s-Modus",
  ]
    .filter(Boolean)
    .join("\n");
}
