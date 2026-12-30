"use client";

import { Flame, CheckCircle2, Target } from "lucide-react";
import type { DailyPuzzle, Locale, RarityTier, StageResult } from "@/types/game";
import { TIER_META } from "@/lib/tiers";
import { getUi, TIER_EN } from "@/lib/i18n";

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

const PEAK_OFFSETS = [20, 15, 18, 11, 14, 7, 2];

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
  const progressPct = Math.min(100, Math.round((displayKm / maxKm) * 100));

  return (
    <div className="rounded-2xl heimat-paper border-2 border-[#C8B99D] px-5 pt-3.5 pb-4 shadow-[0_6px_22px_rgba(21,59,94,0.06)] space-y-3 overflow-hidden">
      {/* Top row: km odometer + combo + Daily Quest pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="font-mono-num text-lg sm:text-xl font-bold text-[#153B5E] leading-none">
            {displayKm}{" "}
            <span className="text-xs font-medium text-[#6C665A]">
              / {maxKm} km
            </span>
          </div>
          {comboCount >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDF0EE] text-[#B83B3B] border border-[#B83B3B]/25 text-[11px] font-bold animate-badge-reveal">
              <Flame className="h-3 w-3" />
              {ui.comboLabel(comboCount)}
            </span>
          )}
        </div>

        {/* Live Daily Quest Pill */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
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

      {/* Heinrich Berann Miniature Alpine Horizon Progress */}
      <div className="relative pt-1 rounded-xl overflow-hidden bg-gradient-to-b from-[#DCEBF4] via-[#F2F6F4] to-[#E9EFE1] border border-[#D8CCB6]/70">
        <svg
          viewBox="0 0 700 58"
          className="w-full h-14 block select-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="berannFarPeak" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8AA8BE" />
              <stop offset="60%" stopColor="#5D829E" />
              <stop offset="100%" stopColor="#3B6180" />
            </linearGradient>
            <linearGradient id="berannSpruceHill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6CA146" />
              <stop offset="55%" stopColor="#3D7B47" />
              <stop offset="100%" stopColor="#265B3A" />
            </linearGradient>
          </defs>
          {/* Distant Snow-Lit Berann Alpine Range */}
          <path
            d="M0 58 L0 38 L88 26 L185 33 L292 17 L405 26 L515 11 L615 18 L700 5 L700 58 Z"
            fill="url(#berannFarPeak)"
            fillOpacity="0.45"
          />
          <polygon points="515,11 495,18 525,16 540,19" fill="#FFFDF8" fillOpacity="0.9" />
          <polygon points="700,5 660,12 680,15 700,14" fill="#FFFDF8" fillOpacity="0.92" />
          {/* Foreground Lush Spruce & Meadow Foothills */}
          <path
            d="M0 58 L0 44 L110 34 L215 41 L325 29 L435 37 L545 25 L640 31 L700 22 L700 58 Z"
            fill="url(#berannSpruceHill)"
            fillOpacity="0.55"
          />
          {/* Golden Summit Ridge Trail */}
          <path
            d="M0 40 L95 28 L195 36 L300 20 L405 28 L515 13 L615 19 L700 6"
            fill="none"
            stroke="#D4962A"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeOpacity="0.7"
          />
        </svg>

        {/* 7 Stage Medallions perched along the Berann Alpine Horizon */}
        <div className="absolute inset-0 grid grid-cols-7 items-center px-1 sm:px-2">
          {puzzle.questions.map((q, idx) => {
            const res = stageResults[idx];
            const isCurrent = idx === stageIndex;
            const meta = res ? TIER_META[res.tier as RarityTier] : null;
            const label =
              res && meta
                ? locale === "en"
                  ? TIER_EN[res.tier].name
                  : meta.name
                : ui.stageOf(idx + 1, 7);

            return (
              <div
                key={q.id}
                className="flex flex-col items-center justify-center"
                style={{ paddingTop: `${PEAK_OFFSETS[idx]}px` }}
              >
                <div
                  className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-xs font-mono-num font-bold transition-all duration-300 shadow-xs ${
                    res
                      ? "border-2 border-[#FFFDF8] ring-1 ring-[#9A562E]/30 scale-100"
                      : isCurrent
                        ? "bg-[#B83B3B] text-white ring-4 ring-[#FFD86B]/60 scale-110"
                        : "bg-[#FFFDF8]/95 text-[#5D564A] border border-[#C8B99D]"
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
                        className="w-7 h-7 object-contain animate-badge-reveal"
                      />
                    ) : (
                      <span>{meta?.emoji}</span>
                    )
                  ) : (
                    idx + 1
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom slim progress meter + next checkpoint */}
      <div className="flex items-center gap-3 text-[11px] text-[#4E5F6E]">
        <div className="flex-1 h-2 rounded-full bg-[#EFE7D5] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2C6B43] via-[#1F8FA6] to-[#D4962A] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="shrink-0 font-medium">{nextCheckpointText}</span>
      </div>
    </div>
  );
}
