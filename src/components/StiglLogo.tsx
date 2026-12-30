"use client";

export default function StiglLogo({ size = 38 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-xl overflow-hidden shadow-xs ring-1 ring-[#004B87]/20 group-hover:scale-105 group-active:scale-95 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    >
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <defs>
          <linearGradient id="stiglSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#004B87" />
            <stop offset="55%" stopColor="#008CD2" />
            <stop offset="100%" stopColor="#7BD1F5" />
          </linearGradient>
          <linearGradient id="stiglMeadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3DA368" />
            <stop offset="100%" stopColor="#1E6B42" />
          </linearGradient>
        </defs>

        {/* Alpine Sky */}
        <rect width="44" height="44" fill="url(#stiglSky)" />

        {/* Subtle Bavarian Rauten Diamonds in top sky */}
        <polygon points="8,4 12,8 8,12 4,8" fill="#FFFFFF" fillOpacity="0.14" />
        <polygon points="36,4 40,8 36,12 32,8" fill="#FFFFFF" fillOpacity="0.14" />

        {/* Golden Sunburst Raute */}
        <g className="origin-[33px_11px] group-hover:rotate-45 transition-transform duration-500">
          <circle cx="33" cy="11" r="4.2" fill="#FFD65A" fillOpacity="0.3" />
          <polygon points="33,6.8 36.2,11 33,15.2 29.8,11" fill="#FFD65A" />
        </g>

        {/* Snow-Capped Bavarian Peak */}
        <polygon points="2,32 18,11 34,32" fill="#174A76" />
        <polygon points="18,11 25,32 34,32" fill="#0F3557" />
        <polygon
          points="18,11 12.6,18 15.6,16.8 18.2,18.6 21,16.8 23.4,18"
          fill="#FFFFFF"
        />

        {/* Rolling Green Meadow */}
        <path d="M0 31 Q22 26 44 31 L44 44 L0 44 Z" fill="url(#stiglMeadow)" />

        {/* Iconic Wooden Stigl (Alpine Pasture Stile) */}
        <g strokeLinecap="round">
          {/* Pasture fence rails */}
          <line x1="3" y1="33" x2="41" y2="33" stroke="#7A4423" strokeWidth="2.2" />
          <line x1="3" y1="38.5" x2="41" y2="38.5" stroke="#6E3B1D" strokeWidth="2.2" />
          {/* Wooden Stigl A-frame ladder steps */}
          <line x1="15.5" y1="41" x2="20.5" y2="22" stroke="#D99B5E" strokeWidth="2.8" />
          <line x1="28.5" y1="41" x2="23.5" y2="22" stroke="#C48245" strokeWidth="2.8" />
          <line x1="16.5" y1="36" x2="27.5" y2="36" stroke="#F4D3A1" strokeWidth="2.2" />
          <line x1="18" y1="30.5" x2="26" y2="30.5" stroke="#F4D3A1" strokeWidth="2.2" />
          <line x1="19.5" y1="25.5" x2="24.5" y2="25.5" stroke="#F4D3A1" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
