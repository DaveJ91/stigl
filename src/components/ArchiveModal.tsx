"use client";

import { X, CheckCircle2, Calendar, Compass, Shuffle } from "lucide-react";
import type { CompletedRun, DailyPuzzle, Locale } from "@/types/game";
import { assetPath } from "@/lib/assets";
import { getRouteById } from "@/data/routes";
import { getUi } from "@/lib/i18n";
import { LueftlCorner } from "@/components/BavarianHeimatCard";

interface ArchiveModalProps {
  puzzles: DailyPuzzle[];
  activeDayNumber: number;
  todayDayNumber: number;
  runs: Record<number, CompletedRun>;
  locale: Locale;
  onSelectDay: (dayNumber: number) => void;
  onStartRandomMix: () => void;
  onClose: () => void;
}

export default function ArchiveModal({
  puzzles,
  activeDayNumber,
  todayDayNumber,
  runs,
  locale,
  onSelectDay,
  onStartRandomMix,
  onClose,
}: ArchiveModalProps) {
  const ui = getUi(locale);

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#10283E]/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-[#FFFDF8] border-2 border-[#C8B99D] overflow-hidden shadow-2xl animate-card-enter"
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
            <Calendar className="h-4 w-4 text-[#FFD86B]" />
            <h2 className="font-serif-display font-bold text-lg tracking-tight">
              {ui.archiveTitle(puzzles.length)}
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

        <div className="relative max-h-[78vh] overflow-y-auto">
          {/* Subtle Lüftlmalerei Corners */}
          <div className="pointer-events-none absolute top-0 left-0 z-10 opacity-75">
            <LueftlCorner size="sm" />
          </div>
          <div className="pointer-events-none absolute top-0 right-0 z-10 opacity-75">
            <LueftlCorner size="sm" flipX />
          </div>

          <div className="relative z-20 p-4 space-y-3">
            {/* Endless Random Mix CTA in Berann Spruce-to-Navy Palette */}
            <button
              type="button"
              onClick={() => {
                onStartRandomMix();
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 rounded-xl p-3 bg-gradient-to-r from-[#153B5E] via-[#1E5459] to-[#2C6B43] text-[#FFFDF8] border border-[#C8B99D]/50 shadow-xs btn-tactile cursor-pointer"
            >
              <div className="flex items-center gap-2.5 text-left">
                <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Shuffle className="h-4 w-4 text-[#FFD86B]" />
                </span>
                <div>
                  <div className="font-serif-display font-bold text-sm">
                    {ui.randomTour} (147{" "}
                    {locale === "en" ? "Questions" : "Fragen"})
                  </div>
                  <div className="text-[11px] text-[#EFE8D8]">
                    {locale === "en"
                      ? "7 fresh shuffled stages across all topics"
                      : "7 frisch gemischte Etappen quer durch alle Themen"}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#FFD86B] text-[#162C42] text-xs font-bold shrink-0">
                {locale === "en" ? "Play" : "Start"}
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {puzzles.map((p) => {
                const run = runs[p.dayNumber];
                const route = getRouteById(p.routeId);
                const isSelected = p.dayNumber === activeDayNumber;
                const isToday = p.dayNumber === todayDayNumber;
                const title = locale === "en" ? p.titleEn ?? p.title : p.title;
                return (
                  <button
                    key={p.dayNumber}
                    type="button"
                    onClick={() => {
                      onSelectDay(p.dayNumber);
                      onClose();
                    }}
                    className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#2C6B43] bg-[#EBF5ED] shadow-xs"
                        : "border-[#D8CCB6] bg-[#FFFDF8] hover:border-[#9A562E]/60 hover:bg-[#F6F1E4]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-bold text-[#153B5E]">
                        Stigl #{p.dayNumber}
                        {isToday && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#2C6B43] text-[#FFFDF8] text-[10px] font-sans">
                            {ui.today}
                          </span>
                        )}
                        {p.dayNumber >= 15 && !isToday && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#FFF8E6] border border-[#D4962A]/40 text-[#7C500A] text-[10px] font-sans">
                            {locale === "en" ? "New" : "Neu"}
                          </span>
                        )}
                      </span>
                      {run ? (
                        <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-[#2C6B43]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {run.totalKm} km
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#6C665A]">
                          {ui.openStatus}
                        </span>
                      )}
                    </div>
                    <div className="font-serif-display font-bold text-sm text-[#162C42] mt-1 truncate">
                      {title}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-[#5D6B78] mt-0.5 truncate">
                      <Compass className="h-3 w-3 shrink-0 text-[#9A562E]" />
                      <span className="truncate">{route.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Painted Bavarian Village & Maibaum Vignette Footer */}
          <div className="w-full overflow-hidden -mt-2 pointer-events-none select-none">
            <img
              src={assetPath("/art/ui/scene-dorf-maibaum.webp")}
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
