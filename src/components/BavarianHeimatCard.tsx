"use client";

import type { ReactNode, RefObject } from "react";
import { ArrowRight } from "lucide-react";
import { assetPath } from "@/lib/assets";

interface BavarianHeimatCardProps {
  children: ReactNode;
  boostArmed?: boolean;
  showMaibaum?: boolean;
  showCow?: boolean;
  showFlowers?: boolean;
  showMeadow?: boolean;
  meadowSrc?: string;
  meadowAlt?: string;
  meadowCaption?: string;
  accentBorderColor?: string;
  onCowClick?: () => void;
  cowBounced?: boolean;
}

/**
 * Ornate Bad Tölz / Oberammergau Lüftlmalerei corner scrollwork SVG
 * (Cobalt blue, ochre gold, spruce green, geranium red + white edelweiss).
 */
export function LueftlCorner({
  flipX = false,
  flipY = false,
  size = "md",
}: {
  flipX?: boolean;
  flipY?: boolean;
  size?: "sm" | "md";
}) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  const sizeClass =
    size === "sm"
      ? "w-10 h-10 sm:w-12 sm:h-12"
      : "w-14 h-14 sm:w-18 sm:h-18";

  return (
    <svg
      viewBox="0 0 92 92"
      className={`pointer-events-none ${sizeClass} select-none`}
      style={{ transform: `scale(${sx}, ${sy})` }}
      aria-hidden="true"
    >
      {/* Double golden inner frame lines */}
      <path
        d="M12 88 V20 Q12 12 20 12 H88"
        fill="none"
        stroke="#C89B3C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M17 84 V23 Q17 17 23 17 H84"
        fill="none"
        stroke="#2B74A8"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />
      {/* Cobalt Rococo curl */}
      <path
        d="M14 44 C6 34 8 18 22 14 C32 11 42 18 36 26 C32 31 24 28 26 22"
        fill="none"
        stroke="#1F5F99"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Ochre & Geranium flourishes */}
      <path
        d="M42 13 C52 7 64 10 68 18 C61 18 56 22 50 19"
        fill="#D4962A"
        stroke="#7C500A"
        strokeWidth="0.9"
      />
      <path
        d="M13 42 C7 52 10 64 18 68 C18 61 22 56 19 50"
        fill="#C9464E"
        stroke="#7A2229"
        strokeWidth="0.9"
      />
      {/* Spruce leaves */}
      <path d="M26 26 Q38 30 43 41 Q31 38 26 26 Z" fill="#2C6B43" />
      <path d="M28 24 Q42 20 50 26 Q38 29 28 24 Z" fill="#4E8A44" />
      {/* Painted White Edelweiss blossom in the corner */}
      <g transform="translate(26 26)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6.5"
            rx="2.3"
            ry="5.2"
            fill="#FFFDF8"
            stroke="#9E9480"
            strokeWidth="0.7"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle
          cx="0"
          cy="0"
          r="3.1"
          fill="#E6B234"
          stroke="#9A6814"
          strokeWidth="0.8"
        />
      </g>
      {/* Tiny Cobalt Alpine Gentian Bud */}
      <path
        d="M44 21 L51 17 L48 25 Z"
        fill="#1E62B0"
        stroke="#103866"
        strokeWidth="0.6"
      />
    </svg>
  );
}

/**
 * Concept 01: Symmetrical Bad Tölz Lüftlmalerei Floral End-Flourish SVG
 * flanking the painted cartouche answer pill.
 */
function CartoucheEndFlourish({ flipX = false }: { flipX?: boolean }) {
  return (
    <svg
      viewBox="0 0 46 84"
      className="hidden sm:block w-8 h-15 shrink-0 pointer-events-none select-none transition-transform duration-300 group-focus-within/cartouche:scale-105"
      style={flipX ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      {/* Upper gold & cobalt Rococo curl */}
      <path
        d="M42 22 C37 9 27 4 23 11 C20 15 25 19 29 15"
        fill="none"
        stroke="#C89B3C"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M41 28 C33 17 24 19 21 26"
        fill="none"
        stroke="#3B6F9F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Lower gold & cobalt Rococo curl */}
      <path
        d="M42 62 C37 75 27 80 23 73 C20 69 25 65 29 69"
        fill="none"
        stroke="#C89B3C"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M41 56 C33 67 24 65 21 58"
        fill="none"
        stroke="#3B6F9F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Tiny alpine leaves & upper/lower flower buds */}
      <path d="M27 32 Q19 25 14 27 Q18 33 27 32 Z" fill="#6F8C63" />
      <path d="M27 52 Q19 59 14 57 Q18 51 27 52 Z" fill="#6F8C63" />
      <ellipse cx="14" cy="24" rx="2.8" ry="4.5" fill="#FFFDF8" stroke="#9B917E" strokeWidth="0.7" transform="rotate(-24 14 24)" />
      <ellipse cx="14" cy="60" rx="2.8" ry="4.5" fill="#FFFDF8" stroke="#9B917E" strokeWidth="0.7" transform="rotate(24 14 60)" />
      {/* Center Painted Edelweiss Blossom */}
      <g transform="translate(15 42)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6.2"
            rx="2.1"
            ry="5"
            fill="#FFFDF8"
            stroke="#9B917E"
            strokeWidth="0.7"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.9" fill="#E6B234" stroke="#9A6814" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

/**
 * Concept 01 — Bad Tölz Lüftlmalerei Painted Cartouche Answer Input & Ceramic Royal Navy Submit Pill.
 */
export function LueftlInputBar({
  inputRef,
  value,
  onChange,
  placeholder,
  submitLabel,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  submitLabel: string;
}) {
  return (
    <div className="group/cartouche flex items-center justify-center gap-0.5 sm:gap-1 py-1">
      <CartoucheEndFlourish />

      <div className="lueftl-cartouche-bar flex-1 min-w-0">
        <div className="lueftl-cartouche-inner flex items-center gap-2 pl-4 sm:pl-6 pr-1.5 py-1.5">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent py-2 sm:py-2.5 font-serif-display text-lg sm:text-xl font-semibold text-[#153B5E] placeholder:text-[#988F80] placeholder:font-normal focus:outline-none"
          />
          <button
            type="submit"
            className="group/btn lueftl-submit-btn px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-serif-display font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>{submitLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#F3D283] transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </button>
        </div>
      </div>

      <CartoucheEndFlourish flipX />
    </div>
  );
}

/**
 * Interactive Hanging Brass Cowbell (Kuhglocke) 25-Second Timer (Concepts #03 & #20).
 * Clickable to ring a genuine Alpine cowbell chime!
 */
export function CowbellTimer({
  timeLeft,
  isUrgent,
  relaxed,
  relaxedLabel,
  onBellClick,
  bellRingKey = 0,
}: {
  timeLeft: number;
  isUrgent: boolean;
  relaxed: boolean;
  relaxedLabel: string;
  onBellClick?: () => void;
  bellRingKey?: number;
}) {
  if (relaxed) {
    return (
      <button
        type="button"
        onClick={onBellClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF5ED] border border-[#2C6B43]/35 text-[#1D5432] text-xs font-bold shadow-xs shrink-0 hover:bg-[#DFF0E3] transition-colors cursor-pointer"
        title="🔔 Kling-Klang!"
      >
        <span>🌿</span>
        <span>{relaxedLabel}</span>
      </button>
    );
  }

  return (
    <button
      key={bellRingKey > 0 ? `ring-${bellRingKey}` : "idle"}
      type="button"
      onClick={onBellClick}
      className={`relative w-16 h-18 shrink-0 flex flex-col items-center justify-start select-none cursor-pointer focus:outline-none hover:scale-105 transition-transform ${
        isUrgent
          ? "animate-cowbell-urgent"
          : bellRingKey > 0
            ? "animate-cowbell-ring"
            : "animate-cowbell"
      }`}
      title={`${timeLeft}s · 🔔`}
      aria-label={`Timer ${timeLeft} seconds — click to ring cowbell`}
    >
      <svg viewBox="0 0 64 74" className="w-full h-full drop-shadow-sm">
        <defs>
          <linearGradient id="brassBell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isUrgent ? "#FFD37A" : "#FFF1B8"} />
            <stop offset="48%" stopColor={isUrgent ? "#E06D3B" : "#D4962A"} />
            <stop offset="100%" stopColor={isUrgent ? "#9E2A2B" : "#8A5912"} />
          </linearGradient>
        </defs>
        {/* Stitched Tan Leather Strap */}
        <rect
          x="24"
          y="0"
          width="16"
          height="17"
          rx="3"
          fill="#8C4F26"
          stroke="#532B10"
          strokeWidth="1.6"
        />
        <line
          x1="27"
          y1="3"
          x2="27"
          y2="14"
          stroke="#F6DEC0"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <line
          x1="37"
          y1="3"
          x2="37"
          y2="14"
          stroke="#F6DEC0"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        {/* Brass Buckle Ring */}
        <rect
          x="22"
          y="13"
          width="20"
          height="7"
          rx="3"
          fill="#D4962A"
          stroke="#6E440C"
          strokeWidth="1.4"
        />
        {/* Classic Alpine Cowbell Trapezoid */}
        <path
          d="M17 22 Q32 17 47 22 L54 55 Q32 63 10 55 Z"
          fill="url(#brassBell)"
          stroke={isUrgent ? "#7A1C1C" : "#6E440C"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner Rim + Clapper */}
        <ellipse
          cx="32"
          cy="56"
          rx="20"
          ry="5"
          fill="#5A390E"
          fillOpacity="0.45"
        />
        <circle
          cx="32"
          cy="63"
          r="4.8"
          fill="#8A5912"
          stroke="#4D2E06"
          strokeWidth="1.4"
        />
        {/* Subtle Glint */}
        <path
          d="M21 26 L17 49"
          stroke="#FFFDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
      </svg>
      <span
        className={`absolute top-[29px] font-mono-num text-sm font-extrabold tracking-tight ${
          isUrgent ? "text-white drop-shadow-xs" : "text-[#2D1A06]"
        }`}
      >
        {timeLeft}s
      </span>
    </button>
  );
}

/**
 * Seamless watercolor Bavarian countryside vignette that fades organically
 * on all 4 sides into the warm #FFFDF8 parchment card with zero hard borders.
 */
export function CountrysideVignette({
  src,
  alt = "",
  caption,
  className = "",
  maxHeightClass = "max-h-[205px] sm:max-h-[250px]",
}: {
  src: string;
  alt?: string;
  caption?: string;
  className?: string;
  maxHeightClass?: string;
}) {
  return (
    <div
      key={src}
      className={`relative z-10 w-full px-4 sm:px-7 pb-4 sm:pb-5 pointer-events-none select-none animate-scene-bloom ${className}`}
    >
      <div className="relative w-full overflow-hidden">
        <img
          src={assetPath(src)}
          alt={alt}
          aria-hidden={!alt}
          className={`w-full h-auto ${maxHeightClass} object-contain object-bottom block mx-auto watercolor-vignette-mask`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, #FFFDF8 0%, rgba(255,253,248,0) 8%, rgba(255,253,248,0) 92%, #FFFDF8 100%), linear-gradient(to bottom, rgba(255,253,248,0.5) 0%, rgba(255,253,248,0) 10%, rgba(255,253,248,0) 84%, #FFFDF8 100%)",
          }}
        />
      </div>
      {caption && (
        <div className="text-right pr-2 sm:pr-4 -mt-1">
          <span className="font-serif-display italic text-[11px] tracking-wide text-[#8C7E68]/90">
            ✦ {caption}
          </span>
        </div>
      )}
    </div>
  );
}

export default function BavarianHeimatCard({
  children,
  boostArmed = false,
  showMaibaum = true,
  showCow = true,
  showFlowers = true,
  showMeadow = true,
  meadowSrc = "/art/ui/card-meadow.webp",
  meadowAlt = "",
  meadowCaption,
  accentBorderColor,
  onCowClick,
  cowBounced = false,
}: BavarianHeimatCardProps) {
  return (
    <div className="relative">
      {/* Concept #15: Blue-and-White Bavarian Maibaum Pole with 6 Guild Shields (desktop side rail) */}
      {showMaibaum && (
        <div
          className="hidden lg:block pointer-events-none absolute -left-[96px] -top-5 bottom-0 z-20 w-[108px] flex items-end"
          aria-hidden="true"
        >
          <img
            src={assetPath("/art/ui/maibaum.webp")}
            alt=""
            className="w-full h-auto max-h-[385px] object-contain drop-shadow-md animate-maibaum"
          />
        </div>
      )}

      {/* Main Warm Cotton-Parchment Heimat Card */}
      <section
        className={`relative rounded-2xl heimat-paper border-2 shadow-[0_10px_30px_rgba(21,59,94,0.08)] transition-all duration-300 overflow-visible ${
          boostArmed
            ? "border-[#D4962A] ring-4 ring-[#FFD86B]/40"
            : "border-[#C8B99D]"
        }`}
        style={
          !boostArmed && accentBorderColor
            ? { borderColor: accentBorderColor }
            : undefined
        }
      >
        {/* Concept #01 & #20: Four Bad Tölz Lüftlmalerei Scrollwork & Edelweiss Corners */}
        <div className="pointer-events-none absolute top-0 left-0 z-10">
          <LueftlCorner />
        </div>
        <div className="pointer-events-none absolute top-0 right-0 z-10">
          <LueftlCorner flipX />
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 z-10 opacity-85">
          <LueftlCorner flipY />
        </div>
        <div className="pointer-events-none absolute bottom-0 right-0 z-10 opacity-85">
          <LueftlCorner flipX flipY />
        </div>

        {/* Concept #01 & #05: Friendly Peeking Simmental Cow with Brass Cowbell */}
        {showCow && (
          <button
            type="button"
            onClick={onCowClick}
            className={`hidden lg:block absolute -right-[82px] top-[118px] z-30 w-24 h-24 cursor-pointer transition-transform hover:scale-110 hover:-rotate-3 focus:outline-none ${
              cowBounced ? "animate-badge-reveal" : ""
            }`}
            title="🔔 Muh! Kling-Klang! 🐄"
            aria-label="Bavarian cow mascot — click to ring cowbell"
          >
            <img
              src={assetPath("/art/ui/peeking-cow.webp")}
              alt=""
              className="w-full h-full object-contain drop-shadow-md scale-x-[-1]"
            />
          </button>
        )}

        {/* Generous, Airy Inner Content Area */}
        <div className="relative z-20 px-7 sm:px-11 pt-7 sm:pt-9 pb-4 sm:pb-5">
          {children}
        </div>

        {/* Concept #11 & #20: Built-In Painted Bavarian Countryside Vignette fading seamlessly into #FFFDF8 */}
        {showMeadow && (
          <CountrysideVignette
            src={meadowSrc}
            alt={meadowAlt}
            caption={meadowCaption}
            className="-mt-1 sm:-mt-3 pb-6 sm:pb-8"
            maxHeightClass="max-h-[205px] sm:max-h-[250px]"
          />
        )}

        {/* Concept #05: Blooming Bavarian Red Geraniums, Edelweiss & Gentian Cluster */}
        {showFlowers && (
          <img
            src={assetPath("/art/ui/flowers-cluster.webp")}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-5 left-1/2 -translate-x-1/2 z-30 w-40 sm:w-52 h-auto drop-shadow-md"
          />
        )}
      </section>
    </div>
  );
}
