import type { RarityTier } from "../types/game";
import { assetPath } from "./assets";

export interface TierMeta {
  tier: RarityTier;
  name: string;
  subtitle: string;
  distanceKm: number;
  emoji: string;
  badgeSrc: string | null;
  accentHex: string;
  softBgHex: string;
  textHex: string;
}

export const TIER_META: Record<RarityTier, TierMeta> = {
  0: {
    tier: 0,
    name: "Verlaufen",
    subtitle: "Im Nebel stecken geblieben",
    distanceKm: 0,
    emoji: "🌫️",
    badgeSrc: null,
    accentHex: "#64748B",
    softBgHex: "#F1F5F9",
    textHex: "#475569",
  },
  1: {
    tier: 1,
    name: "Spatz",
    subtitle: "Sehr häufig · Biergarten-Klassiker",
    distanceKm: 5,
    emoji: "🐦",
    badgeSrc: assetPath("/art/badges/spatz.webp"),
    accentHex: "#008CD2",
    softBgHex: "#EFF6FC",
    textHex: "#004B87",
  },
  2: {
    tier: 2,
    name: "Oachkatzl",
    subtitle: "Beliebt · Englischer Garten",
    distanceKm: 12,
    emoji: "🐿️",
    badgeSrc: assetPath("/art/badges/oachkatzl.webp"),
    accentHex: "#2E8B57",
    softBgHex: "#ECF8F1",
    textHex: "#1B5E3A",
  },
  3: {
    tier: 3,
    name: "Rotfuchs",
    subtitle: "Mittel · Isartal & Voralpen",
    distanceKm: 20,
    emoji: "🦊",
    badgeSrc: assetPath("/art/badges/rotfuchs.webp"),
    accentHex: "#C85A28",
    softBgHex: "#FEF3EC",
    textHex: "#8F3B15",
  },
  4: {
    tier: 4,
    name: "Mankei",
    subtitle: "Selten · Almwiesen",
    distanceKm: 28,
    emoji: "🦫",
    badgeSrc: assetPath("/art/badges/mankei.webp"),
    accentHex: "#0069A7",
    softBgHex: "#E8F4FC",
    textHex: "#004B87",
  },
  5: {
    tier: 5,
    name: "Gams",
    subtitle: "Sehr selten · Hochalpin",
    distanceKm: 38,
    emoji: "🐐",
    badgeSrc: assetPath("/art/badges/gams.webp"),
    accentHex: "#004B87",
    softBgHex: "#E3EEF9",
    textHex: "#003566",
  },
  6: {
    tier: 6,
    name: "Steinadler",
    subtitle: "Rarität · Gipfelkönig",
    distanceKm: 50,
    emoji: "🦅",
    badgeSrc: assetPath("/art/badges/steinadler.webp"),
    accentHex: "#D99B26",
    softBgHex: "#FFF8E6",
    textHex: "#8C5B0A",
  },
};

export const WOLPERTINGER_META = {
  name: "Wolpertinger",
  subtitle: "Sondertrophäe · 260+ km oder 3× Steinadler",
  emoji: "🦌",
  badgeSrc: assetPath("/art/badges/wolpertinger.webp"),
};

export const MAX_STAGE_KM = 50;
export const STAGES_PER_DAY = 7;
export const MAX_DAILY_KM = MAX_STAGE_KM * STAGES_PER_DAY; // 350 km

export function getTierDistance(tier: RarityTier): number {
  return TIER_META[tier].distanceKm;
}

export function checkWolpertinger(
  totalKm: number,
  tiers: RarityTier[]
): boolean {
  const eagles = tiers.filter((t) => t === 6).length;
  return totalKm >= 260 || eagles >= 3;
}
