"use client";

import { X, Timer, Sparkles, CheckCircle2, Compass } from "lucide-react";
import { assetPath } from "@/lib/assets";
import { TIER_META, WOLPERTINGER_META } from "@/lib/tiers";
import type { Locale, RarityTier } from "@/types/game";
import { getUi, TIER_EN } from "@/lib/i18n";
import { LueftlCorner } from "@/components/BavarianHeimatCard";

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
            <Compass className="h-4 w-4 text-[#FFD86B]" />
            <h2 className="font-serif-display font-bold text-lg tracking-tight">
              {ui.rulesTitle}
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

        <div className="relative max-h-[80vh] overflow-y-auto text-sm text-[#162C42]">
          {/* Subtle Lüftlmalerei Corners */}
          <div className="pointer-events-none absolute top-0 left-0 z-10 opacity-75">
            <LueftlCorner size="sm" />
          </div>
          <div className="pointer-events-none absolute top-0 right-0 z-10 opacity-75">
            <LueftlCorner size="sm" flipX />
          </div>

          <div className="relative z-20 p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#F2EBD9] border border-[#D8CCB6] p-3 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-serif-display text-xs font-bold text-[#153B5E]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D4962A]" />
                  {ui.rule1Title}
                </div>
                <p className="text-xs text-[#4E5F6E] leading-relaxed">
                  {ui.rule1Body}
                </p>
              </div>
              <div className="rounded-xl bg-[#F2EBD9] border border-[#D8CCB6] p-3 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-serif-display text-xs font-bold text-[#153B5E]">
                  <Timer className="h-3.5 w-3.5 text-[#9A562E]" />
                  {ui.rule2Title}
                </div>
                <p className="text-xs text-[#4E5F6E] leading-relaxed">
                  {ui.rule2Body}
                </p>
              </div>
              <div className="rounded-xl bg-[#EBF5ED] border border-[#2C6B43]/25 p-3 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-serif-display text-xs font-bold text-[#1D5432]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2C6B43]" />
                  {ui.rule3Title}
                </div>
                <p className="text-xs text-[#4E5F6E] leading-relaxed">
                  {ui.rule3Body}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-serif-display text-xs font-bold text-[#153B5E]">
                {ui.rulesTierHeading}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TIERS.map((t) => {
                  const m = TIER_META[t];
                  const label = locale === "en" ? TIER_EN[t].name : m.name;
                  return (
                    <div
                      key={t}
                      className="flex items-center gap-2.5 rounded-xl p-2 border border-[#D8CCB6]"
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
                          className="font-serif-display text-xs font-bold truncate"
                          style={{ color: m.textHex }}
                        >
                          {label}
                        </div>
                        <div className="font-mono-num text-xs font-semibold text-[#162C42]">
                          +{m.distanceKm} km
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#FFF8E6] border border-[#D4962A]/45 p-2.5">
                <img
                  src={WOLPERTINGER_META.badgeSrc}
                  alt="Wolpertinger"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div>
                  <div className="font-serif-display text-xs font-bold text-[#7C500A]">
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
              className="w-full py-2.5 rounded-xl bg-[#2C6B43] hover:bg-[#235736] text-[#FFFDF8] font-serif-display font-bold text-sm shadow-xs btn-tactile cursor-pointer"
            >
              {ui.rulesCta}
            </button>
          </div>

          {/* Painted Bavarian Spruce Woods & Wooden Stigl Vignette Footer */}
          <div className="w-full overflow-hidden -mt-3 pointer-events-none select-none">
            <img
              src={assetPath("/art/ui/scene-woods.webp")}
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
