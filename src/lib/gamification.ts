import type {
  AchievementId,
  CompletedRun,
  Locale,
  PlayerStats,
} from "../types/game";

export interface ClimberRank {
  minKm: number;
  titleDe: string;
  titleEn: string;
  emoji: string;
}

export const CLIMBER_RANKS: ClimberRank[] = [
  { minKm: 0, titleDe: "Flachlandtiroler", titleEn: "Valley Explorer", emoji: "🥾" },
  { minKm: 150, titleDe: "Isar-Spaziergänger", titleEn: "Isar Stroller", emoji: "🌊" },
  { minKm: 450, titleDe: "Voralpen-Wanderer", titleEn: "Foothill Hiker", emoji: "🌲" },
  { minKm: 900, titleDe: "Alm-Kenner", titleEn: "Alpine Meadow Local", emoji: "🏡" },
  { minKm: 1600, titleDe: "Gipfelstürmer", titleEn: "Summit Climber", emoji: "⛰️" },
  { minKm: 2500, titleDe: "Steinadler-Legende", titleEn: "Golden Eagle Legend", emoji: "🦅" },
];

export function getRankProgress(totalKm: number, locale: Locale) {
  let current = CLIMBER_RANKS[0];
  let next: ClimberRank | null = null;

  for (let i = 0; i < CLIMBER_RANKS.length; i++) {
    if (totalKm >= CLIMBER_RANKS[i].minKm) {
      current = CLIMBER_RANKS[i];
      next = CLIMBER_RANKS[i + 1] ?? null;
    }
  }

  const pct = next
    ? Math.min(
        100,
        Math.round(
          ((totalKm - current.minKm) / (next.minKm - current.minKm)) * 100
        )
      )
    : 100;

  return {
    currentTitle: locale === "en" ? current.titleEn : current.titleDe,
    currentEmoji: current.emoji,
    nextTitle: next ? (locale === "en" ? next.titleEn : next.titleDe) : null,
    kmToNext: next ? Math.max(0, next.minKm - totalKm) : 0,
    pct,
  };
}

export interface AchievementDef {
  id: AchievementId;
  emoji: string;
  titleDe: string;
  titleEn: string;
  descDe: string;
  descEn: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first_tour",
    emoji: "🏔️",
    titleDe: "Erster Gipfel",
    titleEn: "First Summit",
    descDe: "Erste Stigl-Tour abgeschlossen",
    descEn: "Completed your first Stigl tour",
  },
  {
    id: "eagle_spotter",
    emoji: "🦅",
    titleDe: "Steinadler-Auge",
    titleEn: "Eagle Eye",
    descDe: "Eine 50-km-Rarität getroffen",
    descEn: "Spotted a 50 km Golden Eagle rarity",
  },
  {
    id: "no_fog",
    emoji: "☀️",
    titleDe: "Kein Nebel",
    titleEn: "Clear Skies",
    descDe: "Alle 7 Etappen ohne Aussetzer gemeistert",
    descEn: "Hit all 7 stages in one tour with zero misses",
  },
  {
    id: "lightning_fast",
    emoji: "⚡",
    titleDe: "Blitzgescheit",
    titleEn: "Lightning Quick",
    descDe: "Eine Antwort in unter 4 Sekunden eingeloggt",
    descEn: "Locked in a valid answer in under 4 seconds",
  },
  {
    id: "wolpertinger",
    emoji: "🦌",
    titleDe: "Wolpertinger-Jäger",
    titleEn: "Wolpertinger Hunter",
    descDe: "260+ km oder 3× Steinadler in einer Tour",
    descEn: "Scored 260+ km or 3× Golden Eagles in one tour",
  },
  {
    id: "streak_three",
    emoji: "🔥",
    titleDe: "Stammtisch-Serie",
    titleEn: "3-Day Streak",
    descDe: "3 Tage in Folge auf Tour gegangen",
    descEn: "Played 3 days in a row",
  },
  {
    id: "marathon_500",
    emoji: "🧭",
    titleDe: "Alpenüberquerer",
    titleEn: "Alpine Crosser",
    descDe: "Über 500 Gesamtkilometer gewandert",
    descEn: "Hiked over 500 total kilometres",
  },
  {
    id: "map_explorer",
    emoji: "🗺️",
    titleDe: "Bayern-Entdecker",
    titleEn: "Bavaria Explorer",
    descDe: "5 illustrierte Orte auf der Karte entdeckt",
    descEn: "Discovered 5 illustrated landmarks on the map",
  },
];

export function evaluateNewAchievements(
  run: CompletedRun,
  stats: PlayerStats
): AchievementId[] {
  const already = new Set(stats.unlockedAchievements ?? []);
  const newlyUnlocked: AchievementId[] = [];

  const grant = (id: AchievementId, cond: boolean) => {
    if (cond && !already.has(id)) {
      already.add(id);
      newlyUnlocked.push(id);
    }
  };

  grant("first_tour", stats.gamesPlayed >= 1);
  grant(
    "eagle_spotter",
    run.stages.some((s) => s.tier === 6) || stats.steinadlerCount >= 1
  );
  grant(
    "no_fog",
    run.stages.length === 7 && run.stages.every((s) => s.tier > 0)
  );
  grant(
    "lightning_fast",
    run.stages.some(
      (s) => s.tier > 0 && s.answerTimeMs !== undefined && s.answerTimeMs < 4000
    )
  );
  grant("wolpertinger", run.earnedWolpertinger || stats.wolpertingerCount >= 1);
  grant("streak_three", stats.currentStreak >= 3 || stats.bestStreak >= 3);
  grant("marathon_500", stats.totalKm >= 500);
  grant("map_explorer", (stats.discoveredPois?.length ?? 0) >= 5);

  return newlyUnlocked;
}
