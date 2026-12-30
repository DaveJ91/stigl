"use client";

import { X, Flame, Trophy, Compass } from "lucide-react";
import type { PlayerStats, RarityTier } from "@/types/game";
import { TIER_META, WOLPERTINGER_META } from "@/lib/tiers";

interface StatsModalProps {
  stats: PlayerStats;
  onClose: () => void;
}

const TIER_ORDER: RarityTier[] = [6, 5, 4, 3, 2, 1, 0];

export default function StatsModal({ stats, onClose }: StatsModalProps) {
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
        className="w-full max-w-md rounded-2xl bg-white border border-[#004B87]/15 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#004B87] text-white">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#FFD65A]" />
            <h2 className="font-display font-semibold text-base">
              Dein Gipfelbuch
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Top KPI Slabs */}
          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-xl bg-[#EFF6FC] p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#004B87]">
                {stats.gamesPlayed}
              </div>
              <div className="text-[11px] text-[#475569]">Touren</div>
            </div>
            <div className="rounded-xl bg-[#EFF6FC] p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#D94B5A] inline-flex items-center justify-center gap-0.5">
                <Flame className="h-4 w-4" />
                {stats.currentStreak}
              </div>
              <div className="text-[11px] text-[#475569]">Serie</div>
            </div>
            <div className="rounded-xl bg-[#EFF6FC] p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#008CD2]">
                {stats.bestKm}
              </div>
              <div className="text-[11px] text-[#475569]">Rekord km</div>
            </div>
            <div className="rounded-xl bg-[#FFF8E6] p-2.5 text-center">
              <div className="font-mono-num text-xl font-bold text-[#8C5B0A]">
                {stats.steinadlerCount}
              </div>
              <div className="text-[11px] text-[#8C5B0A]">Steinadler</div>
            </div>
          </div>

          {/* Total km & Wolpertinger strip */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#0F2438]">
              <Compass className="h-4 w-4 text-[#008CD2]" />
              <span>
                Gesamt gewandert:{" "}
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

          {/* Wildlife Distribution Bars */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#475569]">
              Gesichtete Wildtiere
            </h3>
            <div className="space-y-1.5">
              {TIER_ORDER.map((t) => {
                const meta = TIER_META[t];
                const count = stats.tierHistogram[t] ?? 0;
                const pct = Math.max(6, Math.round((count / maxCount) * 100));
                return (
                  <div key={t} className="flex items-center gap-2.5 text-xs">
                    <div className="w-7 h-7 flex items-center justify-center shrink-0">
                      {meta.badgeSrc ? (
                        <img
                          src={meta.badgeSrc}
                          alt={meta.name}
                          className="w-7 h-7 object-contain"
                        />
                      ) : (
                        <span className="text-base">{meta.emoji}</span>
                      )}
                    </div>
                    <div className="w-20 font-medium text-[#0F2438] truncate">
                      {meta.name}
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
