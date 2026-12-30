"use client";

import { X, CheckCircle2, Calendar, Compass, Shuffle } from "lucide-react";
import type { CompletedRun, DailyPuzzle, Locale } from "@/types/game";
import { getRouteById } from "@/data/routes";
import { getUi } from "@/lib/i18n";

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
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#0F2438]/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-[#004B87]/15 overflow-hidden shadow-xl animate-card-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#004B87] text-white">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#FFD65A]" />
            <h2 className="font-display font-semibold text-base">
              {ui.archiveTitle(puzzles.length)}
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

        <div className="p-4 space-y-3 max-h-[78vh] overflow-y-auto">
          {/* Endless Random Mix CTA */}
          <button
            type="button"
            onClick={() => {
              onStartRandomMix();
              onClose();
            }}
            className="w-full flex items-center justify-between gap-3 rounded-xl p-3 bg-gradient-to-r from-[#004B87] to-[#008CD2] text-white btn-tactile cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-left">
              <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                <Shuffle className="h-4 w-4 text-[#FFD65A]" />
              </span>
              <div>
                <div className="font-display font-bold text-sm">
                  {ui.randomTour} (147 {locale === "en" ? "Questions" : "Fragen"})
                </div>
                <div className="text-[11px] text-[#DCEEFB]">
                  {locale === "en"
                    ? "7 fresh shuffled stages across all topics"
                    : "7 frisch gemischte Etappen quer durch alle Themen"}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#FFD65A] text-[#092742] text-xs font-bold shrink-0">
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
                      ? "border-[#008CD2] bg-[#EFF6FC]"
                      : "border-[#004B87]/12 bg-white hover:border-[#008CD2]/60 hover:bg-[#F7FAFD]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold text-[#004B87]">
                      Stigl #{p.dayNumber}
                      {isToday && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#008CD2] text-white text-[10px] font-sans">
                          {ui.today}
                        </span>
                      )}
                      {p.dayNumber >= 15 && !isToday && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#FFF8E6] text-[#8C5B0A] text-[10px] font-sans">
                          {locale === "en" ? "New" : "Neu"}
                        </span>
                      )}
                    </span>
                    {run ? (
                      <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-[#2E8B57]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {run.totalKm} km
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#64748B]">
                        {ui.openStatus}
                      </span>
                    )}
                  </div>
                  <div className="font-display font-semibold text-sm text-[#0F2438] mt-1 truncate">
                    {title}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#64748B] mt-0.5 truncate">
                    <Compass className="h-3 w-3 shrink-0 text-[#008CD2]" />
                    <span className="truncate">{route.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
