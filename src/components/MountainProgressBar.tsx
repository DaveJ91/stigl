"use client";

import { Flame, CheckCircle2, Target, Mountain } from "lucide-react";
import type { DailyPuzzle, Locale, RarityTier, StageResult } from "@/types/game";
import { TIER_META } from "@/lib/tiers";
import { getUi, TIER_EN } from "@/lib/i18n";
import { LueftlCorner } from "@/components/BavarianHeimatCard";

interface MountainProgressBarProps {
  puzzle: DailyPuzzle;
  stageIndex: number;
  stageResults: StageResult[];
  displayKm: number;
  maxKm: number;
  nextCheckpointText: string;
  comboCount: number;
  questText: string;
  questDone: boolean;
  locale: Locale;
}

export default function MountainProgressBar({
  puzzle,
  stageIndex,
  stageResults,
  displayKm,
  maxKm,
  nextCheckpointText,
  comboCount,
  questText,
  questDone,
  locale,
}: MountainProgressBarProps) {
  const ui = getUi(locale);
  const totalStages = puzzle.questions.length;
  const kmPct = Math.min(100, Math.round((displayKm / maxKm) * 100));
  const trackPct =
    totalStages > 1
      ? Math.min(
          100,
          Math.max(
            0,
            (Math.min(stageIndex, totalStages - 1) / (totalStages - 1)) * 100
          )
        )
      : 0;

  return (
    <section className="relative rounded-2xl heimat-paper border-2 border-[#C8B99D] shadow-[0_8px_26px_rgba(21,59,94,0.07)] overflow-hidden">
      {/* Matching Bad Tölz Lüftlmalerei Corners */}
      <div className="pointer-events-none absolute top-0 left-0 z-10 opacity-85">
        <LueftlCorner size="sm" />
      </div>
      <div className="pointer-events-none absolute top-0 right-0 z-10 opacity-85">
        <LueftlCorner size="sm" flipX />
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-10 opacity-65">
        <LueftlCorner size="sm" flipY />
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 z-10 opacity-65">
        <LueftlCorner size="sm" flipX flipY />
      </div>

      {/* Whisper-subtle hand-drawn Alpine silhouette tint melting into the cotton paper */}
      <svg
        viewBox="0 0 900 72"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-16 opacity-[0.16] select-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="obMistPeaks" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B74A8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFDF8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 72 L0 48 L95 28 L190 42 L310 18 L430 36 L555 12 L680 30 L795 16 L900 34 L900 72 Z"
          fill="url(#obMistPeaks)"
        />
      </svg>

      <div className="relative z-20 px-4 sm:px-11 py-4 sm:py-5 space-y-3.5 sm:space-y-4">
        {/* Top Row: Painted Distance Cartouche Pill + Combo + Daily Quest */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Matching Cobalt & Antique-Gold Mini Distance Cartouche */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#FFFEFB] to-[#FBF6EA] border border-[#C9A456] ring-2 ring-[#3B6F9F]/20 shadow-xs">
              <Mountain className="h-3.5 w-3.5 text-[#2C6B43]" />
              <span className="font-mono-num text-base sm:text-lg font-bold text-[#153B5E] leading-none">
                {displayKm}
              </span>
              <span className="font-mono-num text-xs font-medium text-[#7C7160] leading-none">
                / {maxKm} km
              </span>
            </div>

            {comboCount >= 2 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF0EE] text-[#B83B3B] border border-[#B83B3B]/25 text-xs font-bold animate-badge-reveal">
                <Flame className="h-3.5 w-3.5" />
                {ui.comboLabel(comboCount)}
              </span>
            )}
          </div>

          {/* Daily Quest Pill */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              questDone
                ? "bg-[#EBF5ED] text-[#1D5432] border border-[#2C6B43]/35 animate-badge-reveal"
                : "bg-[#F2EBD9] text-[#153B5E] border border-[#C8B99D]"
            }`}
          >
            {questDone ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2C6B43]" />
            ) : (
              <Target className="h-3.5 w-3.5 text-[#9A562E]" />
            )}
            <span>{questText}</span>
          </div>
        </div>

        {/* Clean Horizontal 7-Stage Bavarian Wanderweg Journey Stepper */}
        <div className="relative pt-1 pb-0.5">
          {/* Connecting Trail Track (sits cleanly behind the 7 medallions) */}
          <div
            className="absolute top-[22px] sm:top-[24px] left-[7%] right-[7%] h-[3px] rounded-full bg-[#E6DBC4] overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2C6B43] via-[#2B74A8] to-[#D4962A] transition-[width] duration-500 ease-[cubic-bezier(0.05,0.7,0.1,1)]"
              style={{ width: `${Math.max(trackPct, kmPct * 0.85)}%` }}
            />
          </div>

          {/* 7 Symmetrical Stage Medallions */}
          <div className="relative z-10 grid grid-cols-7 items-start">
            {puzzle.questions.map((q, idx) => {
              const res = stageResults[idx];
              const isCurrent = idx === stageIndex && !res;
              const meta = res ? TIER_META[res.tier as RarityTier] : null;
              const label =
                res && meta
                  ? locale === "en"
                    ? TIER_EN[res.tier].name
                    : meta.name
                  : ui.stageOf(idx + 1, totalStages);

              return (
                <div
                  key={q.id}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-xs font-serif-display font-bold transition-[transform,box-shadow,background-color,border-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                      res
                        ? "border-2 border-[#C9A456] shadow-xs scale-100"
                        : isCurrent
                          ? "bg-gradient-to-b from-[#1D4E7A] to-[#153B5E] text-[#FFFDF8] border-2 border-[#C9A456] ring-4 ring-[#FFD86B]/45 scale-110 shadow-sm"
                          : "bg-[#FFFDF8] text-[#7A6F5E] border-[1.5px] border-[#C8B99D]"
                    }`}
                    style={
                      meta ? { backgroundColor: meta.softBgHex } : undefined
                    }
                    title={res ? `${label} (+${res.distanceKm} km)` : label}
                  >
                    {res ? (
                      meta?.badgeSrc ? (
                        <img
                          src={meta.badgeSrc}
                          alt={label}
                          className="w-7 h-7 sm:w-8 sm:h-8 object-contain animate-badge-reveal"
                        />
                      ) : (
                        <span className="text-sm">{meta?.emoji}</span>
                      )
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>

                  {/* Crisp Stage Caption / Earned km */}
                  <span
                    className={`font-mono-num text-[10px] sm:text-[11px] leading-none transition-colors ${
                      res
                        ? "font-bold text-[#2C6B43]"
                        : isCurrent
                          ? "font-bold text-[#153B5E]"
                          : "text-[#9A9080]"
                    }`}
                  >
                    {res
                      ? `+${res.distanceKm}`
                      : locale === "en"
                        ? `St. ${idx + 1}`
                        : `Et. ${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Whispered Trail Progress Line */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 pt-1.5 border-t border-[#EAE1CE]/80 text-[11px]">
          <div className="flex items-center gap-2 text-[#5D6B78]">
            <span className="font-mono-num font-semibold text-[#153B5E]">
              {kmPct}%
            </span>
            <div className="flex-1 sm:flex-none sm:w-36 h-1.5 rounded-full bg-[#EFE7D5] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2C6B43] via-[#2B74A8] to-[#D4962A] transition-[width] duration-500 ease-[cubic-bezier(0.05,0.7,0.1,1)]"
                style={{ width: `${kmPct}%` }}
              />
            </div>
          </div>
          <span className="font-serif-display italic text-[#7C6F5B] sm:truncate">
            ✦ {nextCheckpointText}
          </span>
        </div>
      </div>
    </section>
  );
}
