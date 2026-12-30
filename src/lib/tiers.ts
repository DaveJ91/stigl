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
    accentHex: "#7C7468",
    softBgHex: "#F2EBD9",
    textHex: "#5D564A",
  },
  1: {
    tier: 1,
    name: "Spatz",
    subtitle: "Sehr häufig · Biergarten-Klassiker",
    distanceKm: 5,
    emoji: "🐦",
    badgeSrc: assetPath("/art/badges/spatz.webp"),
    accentHex: "#2B74A8",
    softBgHex: "#EDF4F8",
    textHex: "#153B5E",
  },
  2: {
    tier: 2,
    name: "Oachkatzl",
    subtitle: "Beliebt · Englischer Garten",
    distanceKm: 12,
    emoji: "🐿️",
    badgeSrc: assetPath("/art/badges/oachkatzl.webp"),
    accentHex: "#2C6B43",
    softBgHex: "#EBF5ED",
    textHex: "#1D5432",
  },
  3: {
    tier: 3,
    name: "Rotfuchs",
    subtitle: "Mittel · Isartal & Voralpen",
    distanceKm: 20,
    emoji: "🦊",
    badgeSrc: assetPath("/art/badges/rotfuchs.webp"),
    accentHex: "#B5542B",
    softBgHex: "#FCF1E8",
    textHex: "#7C3616",
  },
  4: {
    tier: 4,
    name: "Mankei",
    subtitle: "Selten · Almwiesen",
    distanceKm: 28,
    emoji: "🦫",
    badgeSrc: assetPath("/art/badges/mankei.webp"),
    accentHex: "#1F8FA6",
    softBgHex: "#E8F4F5",
    textHex: "#125463",
  },
  5: {
    tier: 5,
    name: "Gams",
    subtitle: "Sehr selten · Hochalpin",
    distanceKm: 38,
    emoji: "🐐",
    badgeSrc: assetPath("/art/badges/gams.webp"),
    accentHex: "#153B5E",
    softBgHex: "#EAEFF5",
    textHex: "#153B5E",
  },
  6: {
    tier: 6,
    name: "Steinadler",
    subtitle: "Rarität · Gipfelkönig",
    distanceKm: 50,
    emoji: "🦅",
    badgeSrc: assetPath("/art/badges/steinadler.webp"),
    accentHex: "#D4962A",
    softBgHex: "#FFF7E2",
    textHex: "#7C500A",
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
