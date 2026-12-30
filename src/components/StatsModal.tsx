"use client";

import { X, Flame, Trophy, Compass, Award } from "lucide-react";
import type { Locale, PlayerStats, RarityTier } from "@/types/game";
import { TIER_META, WOLPERTINGER_META } from "@/lib/tiers";
import { getUi, TIER_EN } from "@/lib/i18n";
import { ACHIEVEMENTS, getRankProgress } from "@/lib/gamification";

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
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#0F2438]/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-[#004B87]/15 overflow-hidden shadow-xl animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#004B87] text-white">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#FFD65A]" />
            <h2 className="font-display font-semibold text-base">
              {ui.gipfelbuchTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Climber Rank Level Card */}
          <div className="rounded-xl bg-[#EFF6FC] border border-[#008CD2]/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{rank.currentEmoji}</span>
                <div>
                  <div className="text-[11px] font-semibold text-[#008CD2]">
                    {ui.climberRank}
                  </div>
                  <div className="font-display font-bold text-sm text-[#004B87]">
                    {rank.currentTitle}
                  </div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#004B87]">
                {stats.totalKm.toLocaleString("de-DE")} km
              </span>
            </div>
            <div className="h-2 rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#008CD2] to-[#004B87] transition-all duration-500"
                style={{ width: `${rank.pct}%` }}
              />
            </div>
            <div className="text-[11px] text-[#475569]">
              {rank.nextTitle
                ? ui.nextRankIn(rank.kmToNext, rank.nextTitle)
                : ui.maxRankReached}
            </div>
          </div>

          {/* Top KPI Slabs */}
          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#004B87]">
                {stats.gamesPlayed}
              </div>
              <div className="text-[11px] text-[#475569]">{ui.toursStat}</div>
            </div>
            <div className="rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#D94B5A] inline-flex items-center justify-center gap-0.5">
                <Flame className="h-4 w-4" />
                {stats.currentStreak}
              </div>
              <div className="text-[11px] text-[#475569]">{ui.streakStat}</div>
            </div>
            <div className="rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#008CD2]">
                {stats.bestKm}
              </div>
              <div className="text-[11px] text-[#475569]">{ui.bestKmStat}</div>
            </div>
            <div className="rounded-xl bg-[#FFF8E6] border border-[#E2A528]/25 p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#8C5B0A]">
                {stats.steinadlerCount}
              </div>
              <div className="text-[11px] text-[#8C5B0A]">{ui.eaglesStat}</div>
            </div>
          </div>

          {/* Wolpertinger & Total */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#0F2438]">
              <Compass className="h-4 w-4 text-[#008CD2]" />
              <span>
                {ui.totalHiked}{" "}
                <strong className="font-mono-num text-[#004B87]">
                  {stats.totalKm.toLocaleString("de-DE")} km
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-[#8C5B0A]">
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
              <h3 className="text-xs font-semibold text-[#475569] inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[#E2A528]" />
                {ui.achievementsTitle}
              </h3>
              <span className="font-mono-num text-[11px] font-semibold text-[#008CD2]">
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
                        ? "bg-[#FFF8E6] border-[#E2A528]/40 text-[#0F2438]"
                        : "bg-[#F8FAFC] border-[#004B87]/8 text-[#94A3B8] opacity-70"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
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
            <h3 className="text-xs font-semibold text-[#475569]">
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
                    <div className="w-24 font-medium text-[#0F2438] truncate">
                      {label}
                    </div>
                    <div className="flex-1 h-5 rounded-md bg-[#F1F5F9] overflow-hidden">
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
                      <span className="font-mono-num text-[11px] text-[#94A3B8] w-4 text-right">
                        0
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
