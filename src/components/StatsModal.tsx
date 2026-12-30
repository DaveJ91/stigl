"use client";

import { X, Flame, Trophy, Compass, Award } from "lucide-react";
import type { Locale, PlayerStats, RarityTier } from "@/types/game";
import { assetPath } from "@/lib/assets";
import { TIER_META, WOLPERTINGER_META } from "@/lib/tiers";
import { getUi, TIER_EN } from "@/lib/i18n";
import { ACHIEVEMENTS, getRankProgress } from "@/lib/gamification";
import { LueftlCorner } from "@/components/BavarianHeimatCard";

interface StatsModalProps {
  stats: PlayerStats;
  locale: Locale;
  onClose: () => void;
}

const TIER_ORDER: RarityTier[] = [6, 5, 4, 3, 2, 1, 0];

export default function StatsModal({
  stats,
  locale,
  onClose,
}: StatsModalProps) {
  const ui = getUi(locale);
  const rank = getRankProgress(stats.totalKm, locale);
  const unlocked = new Set(stats.unlockedAchievements ?? []);
  const maxCount = Math.max(
    1,
    ...TIER_ORDER.map((t) => stats.tierHistogram[t] ?? 0)
  );

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#10283E]/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-[#FFFDF8] border-2 border-[#C8B99D] overflow-hidden shadow-2xl animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Berann Alpine Navy Header */}
        <div className="relative flex items-center justify-between px-5 py-4 bg-[#153B5E] text-[#FFFDF8] border-b border-[#C8B99D]/50 overflow-hidden">
          <img
            src={assetPath("/art/hero-berann-panorama.jpg")}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity"
          />
          <div className="relative z-10 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#FFD86B]" />
            <h2 className="font-serif-display font-bold text-lg tracking-tight">
              {ui.gipfelbuchTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 h-8 w-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative max-h-[80vh] overflow-y-auto">
          {/* Subtle Lüftlmalerei Corners */}
          <div className="pointer-events-none absolute top-0 left-0 z-10 opacity-75">
            <LueftlCorner size="sm" />
          </div>
          <div className="pointer-events-none absolute top-0 right-0 z-10 opacity-75">
            <LueftlCorner size="sm" flipX />
          </div>

          <div className="relative z-20 p-5 space-y-5">
            {/* Climber Rank Level Card */}
            <div className="rounded-xl bg-[#F2EBD9] border border-[#C8B99D] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{rank.currentEmoji}</span>
                  <div>
                    <div className="text-[11px] font-semibold text-[#9A562E]">
                      {ui.climberRank}
                    </div>
                    <div className="font-serif-display font-bold text-base text-[#153B5E]">
                      {rank.currentTitle}
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#153B5E] bg-[#FFFDF8] px-2 py-0.5 rounded-md border border-[#D8CCB6]">
                  {stats.totalKm.toLocaleString("de-DE")} km
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#FFFDF8] border border-[#D8CCB6]/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2C6B43] via-[#1F8FA6] to-[#D4962A] transition-all duration-500"
                  style={{ width: `${rank.pct}%` }}
                />
              </div>
              <div className="text-[11px] text-[#5D6B78]">
                {rank.nextTitle
                  ? ui.nextRankIn(rank.kmToNext, rank.nextTitle)
                  : ui.maxRankReached}
              </div>
            </div>

            {/* Top KPI Slabs */}
            <div className="grid grid-cols-4 gap-2">
              <div className="rounded-xl bg-[#F6F1E4] border border-[#D8CCB6] p-2.5 text-center">
                <div className="font-mono-num text-xl font-bold text-[#153B5E]">
                  {stats.gamesPlayed}
                </div>
                <div className="text-[11px] text-[#5D6B78]">{ui.toursStat}</div>
              </div>
              <div className="rounded-xl bg-[#FDF0EE] border border-[#B83B3B]/20 p-2.5 text-center">
                <div className="font-mono-num text-xl font-bold text-[#B83B3B] inline-flex items-center justify-center gap-0.5">
                  <Flame className="h-4 w-4" />
                  {stats.currentStreak}
                </div>
                <div className="text-[11px] text-[#7A2229]">{ui.streakStat}</div>
              </div>
              <div className="rounded-xl bg-[#EBF5ED] border border-[#2C6B43]/25 p-2.5 text-center">
                <div className="font-mono-num text-xl font-bold text-[#2C6B43]">
                  {stats.bestKm}
                </div>
                <div className="text-[11px] text-[#1D5432]">{ui.bestKmStat}</div>
              </div>
              <div className="rounded-xl bg-[#FFF8E6] border border-[#D4962A]/35 p-2.5 text-center">
                <div className="font-mono-num text-xl font-bold text-[#7C500A]">
                  {stats.steinadlerCount}
                </div>
                <div className="text-[11px] text-[#7C500A]">{ui.eaglesStat}</div>
              </div>
            </div>

            {/* Wolpertinger & Total */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F6F1E4] border border-[#D8CCB6] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-[#162C42]">
                <Compass className="h-4 w-4 text-[#2C6B43]" />
                <span>
                  {ui.totalHiked}{" "}
                  <strong className="font-mono-num text-[#153B5E]">
                    {stats.totalKm.toLocaleString("de-DE")} km
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-[#7C500A]">
                <img
                  src={WOLPERTINGER_META.badgeSrc}
                  alt="Wolpertinger"
                  className="w-6 h-6 object-contain"
                />
                <span>{stats.wolpertingerCount}×</span>
              </div>
            </div>

            {/* Achievements Trophy Shelf */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-xs font-bold text-[#153B5E] inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#D4962A]" />
                  {ui.achievementsTitle}
                </h3>
                <span className="font-mono-num text-[11px] font-bold text-[#2C6B43]">
                  {unlocked.size} / {ACHIEVEMENTS.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ACHIEVEMENTS.map((a) => {
                  const isUnlocked = unlocked.has(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`rounded-xl p-2.5 border text-xs transition-all ${
                        isUnlocked
                          ? "bg-[#FFF8E6] border-[#D4962A]/45 text-[#162C42]"
                          : "bg-[#F6F1E4]/70 border-[#D8CCB6]/70 text-[#8E877A] opacity-75"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-serif-display font-bold">
                        <span className={isUnlocked ? "" : "grayscale"}>
                          {a.emoji}
                        </span>
                        <span className="truncate">
                          {locale === "en" ? a.titleEn : a.titleDe}
                        </span>
                      </div>
                      <div className="text-[11px] mt-0.5 leading-snug">
                        {locale === "en" ? a.descEn : a.descDe}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Wildlife Distribution Bars */}
            <div className="space-y-2">
              <h3 className="font-serif-display text-xs font-bold text-[#153B5E]">
                {ui.spottedWildlife}
              </h3>
              <div className="space-y-1.5">
                {TIER_ORDER.map((t) => {
                  const meta = TIER_META[t];
                  const label = locale === "en" ? TIER_EN[t].name : meta.name;
                  const count = stats.tierHistogram[t] ?? 0;
                  const pct = Math.max(6, Math.round((count / maxCount) * 100));
                  return (
                    <div key={t} className="flex items-center gap-2.5 text-xs">
                      <div className="w-7 h-7 flex items-center justify-center shrink-0">
                        {meta.badgeSrc ? (
                          <img
                            src={meta.badgeSrc}
                            alt={label}
                            className="w-7 h-7 object-contain"
                          />
                        ) : (
                          <span className="text-base">{meta.emoji}</span>
                        )}
                      </div>
                      <div className="w-24 font-serif-display font-semibold text-[#162C42] truncate">
                        {label}
                      </div>
                      <div className="flex-1 h-5 rounded-md bg-[#EFE7D5] overflow-hidden">
                        <div
                          className="h-full rounded-md transition-all duration-300 flex items-center justify-end pr-2 font-mono-num text-[11px] font-bold text-white"
                          style={{
                            width: count > 0 ? `${pct}%` : "0%",
                            backgroundColor: meta.accentHex,
                          }}
                        >
                          {count > 0 ? count : ""}
                        </div>
                      </div>
                      {count === 0 && (
                        <span className="font-mono-num text-[11px] text-[#9A9488] w-4 text-right">
                          0
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Painted Alpine Summit & Gipfelkreuz Vignette Footer */}
          <div className="w-full overflow-hidden -mt-2 pointer-events-none select-none">
            <img
              src={assetPath("/art/ui/scene-gipfel-alpen.webp")}
              alt=""
              aria-hidden="true"
              className="w-full h-auto max-h-[125px] object-contain object-bottom block mx-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
