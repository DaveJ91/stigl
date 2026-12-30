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

const PEAK_OFFSETS = [20, 15, 18, 11, 14, 7, 2]; // Rising playful mountain silhouette heights (px top offset)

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
    <div className="rounded-2xl bg-white border border-[#004B87]/15 px-4 pt-3 pb-3.5 shadow-xs space-y-2.5 overflow-hidden">
      {/* Top row: km odometer + combo + Daily Quest pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="font-mono-num text-lg sm:text-xl font-bold text-[#004B87] leading-none">
            {displayKm}{" "}
            <span className="text-xs font-medium text-[#64748B]">
              / {maxKm} km
            </span>
          </div>
          {comboCount >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF2F3] text-[#D94B5A] text-[11px] font-bold animate-badge-reveal">
              <Flame className="h-3 w-3" />
              {ui.comboLabel(comboCount)}
            </span>
          )}
        </div>

        {/* Live Daily Quest Pill */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
            questDone
              ? "bg-[#ECF8F1] text-[#1B5E3A] border border-[#2E8B57]/35 animate-badge-reveal"
              : "bg-[#EFF6FC] text-[#004B87] border border-[#008CD2]/20"
          }`}
        >
          {questDone ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B57]" />
          ) : (
            <Target className="h-3.5 w-3.5 text-[#008CD2]" />
          )}
          <span>{questText}</span>
        </div>
      </div>

      {/* Cartoon Alpine Ridge Stage Progress */}
      <div className="relative pt-1">
        {/* Stylized cartoon Alpine background ridge */}
        <svg
          viewBox="0 0 700 56"
          className="w-full h-14 block select-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ridgeFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EFF6FC" />
              <stop offset="50%" stopColor="#D7EEFA" />
              <stop offset="100%" stopColor="#CBE7F8" />
            </linearGradient>
          </defs>
          <path
            d="M0 56 L0 40 L95 28 L195 36 L300 20 L405 28 L515 13 L615 19 L700 6 L700 56 Z"
            fill="url(#ridgeFill)"
          />
          {/* Cute Snowcaps on right summit */}
          <polygon points="615,19 645,14 670,11 700,6 700,19" fill="#FFFFFF" opacity="0.85" />
          <path
            d="M0 40 L95 28 L195 36 L300 20 L405 28 L515 13 L615 19 L700 6"
            fill="none"
            stroke="#008CD2"
            strokeWidth="2"
            strokeOpacity="0.35"
          />
        </svg>

        {/* 7 Stage Nodes perched along the Alpine Ridge */}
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
                      ? "border-2 border-white ring-1 ring-[#004B87]/15 scale-100"
                      : isCurrent
                        ? "bg-[#004B87] text-white ring-4 ring-[#008CD2]/30 scale-110"
                        : "bg-white/95 text-[#64748B] border border-[#004B87]/20"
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
      <div className="flex items-center gap-3 text-[11px] text-[#475569]">
        <div className="flex-1 h-2 rounded-full bg-[#EFF6FC] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#008CD2] via-[#004B87] to-[#E2A528] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="shrink-0 font-medium">{nextCheckpointText}</span>
      </div>
    </div>
  );
}
