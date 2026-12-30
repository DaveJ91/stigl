"use client";

export default function StiglLogo({ size = 38 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-xl overflow-hidden shadow-xs ring-1 ring-[#9A562E]/35 group-hover:scale-105 group-active:scale-95 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    >
      <svg viewBox="0 0 44 44" className="w-full h-full block">
        <defs>
          <linearGradient id="berannSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E5D92" />
            <stop offset="60%" stopColor="#62A6D2" />
            <stop offset="100%" stopColor="#DCEBF2" />
          </linearGradient>
          <linearGradient id="berannMeadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6CA146" />
            <stop offset="100%" stopColor="#2C6B43" />
          </linearGradient>
        </defs>

        {/* Sunlit Berann Alpine Sky */}
        <rect width="44" height="44" fill="url(#berannSky)" />

        {/* Warm Sunlit Cloud */}
        <path d="M26 11 C26 8.5 29 7.5 31.5 9 C33.5 6.5 38 7 39 9.5 C41 9.5 42 11.5 41 13 L26 13 Z" fill="#FFFDF8" fillOpacity="0.82" />

        {/* Berann Sun-Lit & Shadow-Side Craggy Alpine Peak */}
        <polygon points="1,31 18,9 36,31" fill="#4E6D86" />
        <polygon points="18,9 26,31 36,31" fill="#2A4660" />
        <polygon points="18,9 11,19 15.5,17.2 18.5,19.4 21.5,16.8 24.5,19" fill="#FFFDF8" />
        {/* Warm sunlit golden rock highlight */}
        <polygon points="18,9 11,19 15,24 18,16" fill="#F2D7A7" fillOpacity="0.45" />

        {/* Turquoise Foothill Lake Glint */}
        <ellipse cx="32" cy="29.5" rx="9" ry="2.2" fill="#1F8FA6" />

        {/* Rolling Sunlit Berann Pasture */}
        <path d="M0 30.5 Q22 26 44 31 L44 44 L0 44 Z" fill="url(#berannMeadow)" />

        {/* Iconic Wooden Stigl (Alpine Pasture Stile) */}
        <g strokeLinecap="round">
          <line x1="2" y1="33.5" x2="42" y2="33.5" stroke="#6E3B1D" strokeWidth="2.1" />
          <line x1="2" y1="38.5" x2="42" y2="38.5" stroke="#5C3016" strokeWidth="2.1" />
          <line x1="15.5" y1="41" x2="20.5" y2="22" stroke="#C98A4B" strokeWidth="2.8" />
          <line x1="28.5" y1="41" x2="23.5" y2="22" stroke="#A86832" strokeWidth="2.8" />
          <line x1="16.5" y1="36" x2="27.5" y2="36" stroke="#F6DEC0" strokeWidth="2.1" />
          <line x1="18" y1="30.5" x2="26" y2="30.5" stroke="#F6DEC0" strokeWidth="2.1" />
          <line x1="19.5" y1="25.5" x2="24.5" y2="25.5" stroke="#F6DEC0" strokeWidth="1.9" />
        </g>
      </svg>
    </div>
  );
}
