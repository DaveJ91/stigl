"use client";

import { X, Timer, Sparkles, CheckCircle2 } from "lucide-react";
import { TIER_META, WOLPERTINGER_META } from "@/lib/tiers";
import type { Locale, RarityTier } from "@/types/game";
import { getUi, TIER_EN } from "@/lib/i18n";

interface HowToPlayModalProps {
  locale: Locale;
  onClose: () => void;
}

const TIERS: Exclude<RarityTier, 0>[] = [1, 2, 3, 4, 5, 6];

export default function HowToPlayModal({
  locale,
  onClose,
}: HowToPlayModalProps) {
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
          <h2 className="font-display font-semibold text-base">
            {ui.rulesTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto text-sm text-[#0F2438]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#EFF6FC] p-3 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004B87]">
                <Sparkles className="h-3.5 w-3.5 text-[#008CD2]" />
                {ui.rule1Title}
              </div>
              <p className="text-xs text-[#475569]">{ui.rule1Body}</p>
            </div>
            <div className="rounded-xl bg-[#EFF6FC] p-3 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004B87]">
                <Timer className="h-3.5 w-3.5 text-[#008CD2]" />
                {ui.rule2Title}
              </div>
              <p className="text-xs text-[#475569]">{ui.rule2Body}</p>
            </div>
            <div className="rounded-xl bg-[#EFF6FC] p-3 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004B87]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B57]" />
                {ui.rule3Title}
              </div>
              <p className="text-xs text-[#475569]">{ui.rule3Body}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#475569]">
              {ui.rulesTierHeading}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TIERS.map((t) => {
                const m = TIER_META[t];
                const label = locale === "en" ? TIER_EN[t].name : m.name;
                return (
                  <div
                    key={t}
                    className="flex items-center gap-2.5 rounded-xl p-2 border border-[#004B87]/10"
                    style={{ backgroundColor: m.softBgHex }}
                  >
                    {m.badgeSrc && (
                      <img
                        src={m.badgeSrc}
                        alt={label}
                        className="w-10 h-10 object-contain shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div
                        className="text-xs font-bold truncate"
                        style={{ color: m.textHex }}
                      >
                        {label}
                      </div>
                      <div className="font-mono-num text-xs font-semibold text-[#0F2438]">
                        +{m.distanceKm} km
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-[#FFF8E6] border border-[#E2A528]/35 p-2.5">
              <img
                src={WOLPERTINGER_META.badgeSrc}
                alt="Wolpertinger"
                className="w-11 h-11 object-contain shrink-0"
              />
              <div>
                <div className="text-xs font-bold text-[#8C5B0A]">
                  {ui.wolpertingerRuleTitle}
                </div>
                <div className="text-xs text-[#6B4A10]">
                  {ui.wolpertingerRuleBody}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm btn-tactile cursor-pointer"
          >
            {ui.rulesCta}
          </button>
        </div>
      </div>
    </div>
  );
}
