export interface CartoonyPoi {
  id: string;
  nameDe: string;
  nameEn: string;
  region: string;
  factDe: string;
  factEn: string;
  lat: number;
  lon: number;
  animClass: string;
  size: number;
  svg: string;
}

export const CARTOONY_POIS: CartoonyPoi[] = [
  {
    id: "frauenkirche",
    nameDe: "Frauenkirche · München",
    nameEn: "Frauenkirche · München",
    region: "München · 519 m",
    factDe: "99 Meter hohe Zwillingstürme — kein Gebäude in der Altstadt darf höher sein!",
    factEn: "99 m twin onion domes — city rules keep downtown buildings below their height!",
    lat: 48.1386,
    lon: 11.5736,
    animClass: "poi-bob-slow",
    size: 38,
    svg: `<svg viewBox="0 0 44 44" width="38" height="38">
      <circle cx="22" cy="22" r="20" fill="#FFFDF7" stroke="#004B87" stroke-width="2.4"/>
      <circle cx="22" cy="22" r="17" fill="#EFF6FC"/>
      <rect x="11" y="22" width="22" height="12" rx="2" fill="#D96E52" stroke="#5A281A" stroke-width="1.3"/>
      <rect x="13" y="13" width="6.5" height="20" rx="1" fill="#E37C60" stroke="#5A281A" stroke-width="1.2"/>
      <path d="M12.5 14 C12.5 8.5 16.25 7 16.25 5.5 C16.25 7 20 8.5 20 14 Z" fill="#2E9E6E" stroke="#185C3F" stroke-width="1.1"/>
      <rect x="24.5" y="13" width="6.5" height="20" rx="1" fill="#D1684D" stroke="#5A281A" stroke-width="1.2"/>
      <path d="M24 14 C24 8.5 27.75 7 27.75 5.5 C27.75 7 31.5 8.5 31.5 14 Z" fill="#25845B" stroke="#185C3F" stroke-width="1.1"/>
      <rect x="15.2" y="17" width="2.2" height="4" rx="1" fill="#FFF3C4"/>
      <rect x="26.7" y="17" width="2.2" height="4" rx="1" fill="#FFF3C4"/>
    </svg>`,
  },
  {
    id: "biergarten-muc",
    nameDe: "Biergarten & Brezn · Englischer Garten",
    nameEn: "Beer Garden & Pretzel · Englischer Garten",
    region: "München",
    factDe: "Seit 1812 darf man im Münchner Biergarten seine eigene Brotzeit mitbringen!",
    factEn: "Since 1812, bringing your own Brotzeit picnic to a München beer garden is an official right!",
    lat: 48.165,
    lon: 11.615,
    animClass: "poi-wiggle",
    size: 32,
    svg: `<svg viewBox="0 0 44 44" width="32" height="32">
      <circle cx="22" cy="22" r="20" fill="#FFF8E6" stroke="#D99B26" stroke-width="2.4"/>
      <!-- Foaming Maß Beer Mug -->
      <rect x="11" y="16" width="13" height="17" rx="2.5" fill="#F4B93B" stroke="#7A4C0E" stroke-width="1.5"/>
      <path d="M24 19 H27.5 C29.5 19 29.5 28 27.5 28 H24" fill="none" stroke="#7A4C0E" stroke-width="2"/>
      <path d="M10 16 C10 12 14 11 16 13 C18 10 23 11 24.5 16 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
      <!-- Cute Golden Pretzel -->
      <path d="M25 26 C25 21 34 21 34 26 C34 30 29 33 25 31 C28 29 31 27 33 24" fill="none" stroke="#B86B2B" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "augsburg",
    nameDe: "Perlachturm & Fuggerei · Augsburg",
    nameEn: "Perlach Tower & Fuggerei · Augsburg",
    region: "Schwaben · 494 m",
    factDe: "Die Fuggerei (1521) kostet bis heute nur 88 Cent Jahreskaltmiete!",
    factEn: "Founded in 1521, Augsburg's Fuggerei still charges just €0.88 rent per year!",
    lat: 48.3689,
    lon: 10.8986,
    animClass: "poi-bob-slow",
    size: 34,
    svg: `<svg viewBox="0 0 44 44" width="34" height="34">
      <circle cx="22" cy="22" r="20" fill="#FFFDF7" stroke="#004B87" stroke-width="2.4"/>
      <circle cx="22" cy="22" r="17" fill="#FEF5E4"/>
      <rect x="16" y="16" width="12" height="19" rx="1.5" fill="#F2D7A7" stroke="#6E472B" stroke-width="1.4"/>
      <path d="M14.5 16.5 C15 10.5 22 8 22 6 C22 8 29 10.5 29.5 16.5 Z" fill="#2E9E6E" stroke="#185C3F" stroke-width="1.2"/>
      <circle cx="22" cy="21" r="2.8" fill="#FFFFFF" stroke="#004B87" stroke-width="1.2"/>
      <line x1="22" y1="21" x2="22" y2="19.3" stroke="#004B87" stroke-width="1"/>
      <line x1="22" y1="21" x2="23.5" y2="21" stroke="#004B87" stroke-width="1"/>
    </svg>`,
  },
  {
    id: "ammersee",
    nameDe: "Segelboot · Ammersee & Herrsching",
    nameEn: "Sailboat · Ammersee & Herrsching",
    region: "Fünfseenland · 533 m",
    factDe: "Herrsching hat die längste zusammenhängende Seepromenade Deutschlands!",
    factEn: "Herrsching boasts the longest continuous lakeside promenade in Germany!",
    lat: 48.005,
    lon: 11.125,
    animClass: "poi-sail",
    size: 33,
    svg: `<svg viewBox="0 0 44 44" width="33" height="33">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#008CD2" stroke-width="2.4"/>
      <path d="M4 28 Q13 24 22 28 Q31 32 40 28 L40 42 L4 42 Z" fill="#0E88C7"/>
      <path d="M12 27 L32 27 L28.5 32 L15.5 32 Z" fill="#A4643B" stroke="#5E351D" stroke-width="1.2"/>
      <polygon points="22,9 22,25.5 31,25.5" fill="#FFFFFF" stroke="#004B87" stroke-width="1.2"/>
      <polygon points="20.5,12 20.5,25.5 13.5,25.5" fill="#FFD65A" stroke="#8C5B0A" stroke-width="1.1"/>
    </svg>`,
  },
  {
    id: "andechs",
    nameDe: "Kloster Andechs · Heiliger Berg",
    nameEn: "Kloster Andechs · Heiliger Berg",
    region: "Fünfseenland · 711 m",
    factDe: "Hoch über dem Ammersee brauen die Benediktiner den weltberühmten Andechser Doppelbock.",
    factEn: "Perched above Ammersee, Benedictine monks brew world-famous Doppelbock beer here.",
    lat: 47.974,
    lon: 11.182,
    animClass: "poi-bob-slow",
    size: 30,
    svg: `<svg viewBox="0 0 44 44" width="30" height="30">
      <circle cx="22" cy="22" r="20" fill="#ECF8F1" stroke="#2E8B57" stroke-width="2.4"/>
      <path d="M4 33 Q22 24 40 33 L40 42 L4 42 Z" fill="#3DA368"/>
      <rect x="13" y="20" width="18" height="12" rx="1.5" fill="#FFFDF7" stroke="#6E472B" stroke-width="1.2"/>
      <polygon points="11,20 22,13 33,20" fill="#C94B4B"/>
      <rect x="24" y="11" width="5.5" height="14" fill="#FFFDF7" stroke="#6E472B" stroke-width="1.1"/>
      <path d="M23.5 12 C23.5 8 26.75 7 26.75 5.5 C26.75 7 30 8 30 12 Z" fill="#2E9E6E"/>
    </svg>`,
  },
  {
    id: "starnberg",
    nameDe: "Bootshaus · Starnberger See",
    nameEn: "Boathouse · Starnberger See",
    region: "Fünfseenland · 584 m",
    factDe: "Bis zu 127 Meter tief — mit Blick auf die Zugspitze direkt vom Dampfersteg!",
    factEn: "Up to 127 m deep — with direct views of the Zugspitze from the wooden steamer piers!",
    lat: 47.915,
    lon: 11.335,
    animClass: "poi-sail",
    size: 33,
    svg: `<svg viewBox="0 0 44 44" width="33" height="33">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#008CD2" stroke-width="2.4"/>
      <path d="M4 29 Q22 25 40 29 L40 42 L4 42 Z" fill="#0E88C7"/>
      <rect x="12" y="19" width="16" height="11" rx="1.5" fill="#A4643B" stroke="#5E351D" stroke-width="1.2"/>
      <polygon points="9.5,19.5 20,11 30.5,19.5" fill="#D94B5A" stroke="#7A222D" stroke-width="1.1"/>
      <rect x="18" y="23" width="5" height="7" fill="#3B2416"/>
      <rect x="28" y="27" width="9" height="2.8" fill="#C68452"/>
    </svg>`,
  },
  {
    id: "weilheim",
    nameDe: "Bauernhof · Weilheim & Pfaffenwinkel",
    nameEn: "Farmhouse · Weilheim & Pfaffenwinkel",
    region: "Pfaffenwinkel · 563 m",
    factDe: "Zwischen Ammersee, Weilheim und den Alpen liegen dutzende barocke Klöster & Höfe.",
    factEn: "Between Ammersee, Weilheim, and the Alps sit dozens of baroque abbeys and timber farmhouses.",
    lat: 47.84,
    lon: 11.142,
    animClass: "poi-bob-slow",
    size: 34,
    svg: `<svg viewBox="0 0 44 44" width="34" height="34">
      <circle cx="22" cy="22" r="20" fill="#ECF8F1" stroke="#2E8B57" stroke-width="2.4"/>
      <circle cx="28" cy="10" r="2.2" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="31" cy="7.5" r="1.6" fill="#FFFFFF" opacity="0.65"/>
      <rect x="26" y="11" width="3.5" height="6" fill="#B2583D"/>
      <rect x="10" y="21" width="24" height="13" rx="1.5" fill="#FFFDF7" stroke="#6E3F24" stroke-width="1.3"/>
      <polygon points="7,21.5 22,11 37,21.5" fill="#8C5230" stroke="#5E351D" stroke-width="1.2"/>
      <rect x="12" y="22.5" width="20" height="3.2" fill="#7D492A"/>
      <line x1="14" y1="22.5" x2="30" y2="22.5" stroke="#D94B5A" stroke-width="3" stroke-dasharray="2.5 2.5"/>
      <rect x="19" y="27" width="6" height="7" fill="#7D492A"/>
      <rect x="12.5" y="27.5" width="4" height="4" fill="#FFE699" stroke="#7D492A" stroke-width="0.9"/>
      <rect x="27.5" y="27.5" width="4" height="4" fill="#FFE699" stroke="#7D492A" stroke-width="0.9"/>
    </svg>`,
  },
  {
    id: "kochel-walchen",
    nameDe: "Kochelsee & Walchensee · Kesselberg",
    nameEn: "Kochelsee & Walchensee · Kesselberg Pass",
    region: "Tölzer Land · 801 m",
    factDe: "Zwischen beiden Seen liegen 200 Höhenmeter — verbunden durch legendäre Serpentinen!",
    factEn: "200 m of elevation separate these twin emerald lakes, connected by legendary hairpin curves!",
    lat: 47.625,
    lon: 11.35,
    animClass: "poi-sail",
    size: 32,
    svg: `<svg viewBox="0 0 44 44" width="32" height="32">
      <circle cx="22" cy="22" r="20" fill="#E0F7FA" stroke="#008CD2" stroke-width="2.4"/>
      <polygon points="6,27 17,12 28,27" fill="#2E74A8"/>
      <polygon points="17,12 13.5,17 17,15.8 20.5,17" fill="#FFFFFF"/>
      <polygon points="20,27 30,14 39,27" fill="#1B5584"/>
      <path d="M4 27 Q13 24 22 27 Q31 30 40 27 L40 42 L4 42 Z" fill="#00A8B5"/>
      <line x1="12" y1="32" x2="22" y2="32" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <line x1="25" y1="35" x2="33" y2="35" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "bad-toelz",
    nameDe: "Isar-Floß · Bad Tölz",
    nameEn: "Isar Timber Raft · Bad Tölz",
    region: "Isarwinkel · 656 m",
    factDe: "Von Wolfratshausen & dem Isarwinkel schippern im Sommer traditionelle Musik-Flöße bis München!",
    factEn: "Every summer, giant wooden rafts with live brass bands float down the Isar toward München!",
    lat: 47.76,
    lon: 11.557,
    animClass: "poi-wiggle",
    size: 32,
    svg: `<svg viewBox="0 0 44 44" width="32" height="32">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#008CD2" stroke-width="2.4"/>
      <path d="M4 28 Q22 24 40 28 L40 42 L4 42 Z" fill="#26A0DA"/>
      <!-- Wooden Timber Raft -->
      <rect x="9" y="25" width="26" height="5" rx="2.5" fill="#A4643B" stroke="#5E351D" stroke-width="1.3"/>
      <line x1="13" y1="25" x2="13" y2="30" stroke="#5E351D" stroke-width="1.2"/>
      <line x1="22" y1="25" x2="22" y2="30" stroke="#5E351D" stroke-width="1.2"/>
      <line x1="31" y1="25" x2="31" y2="30" stroke="#5E351D" stroke-width="1.2"/>
      <!-- Blue-White Flag -->
      <line x1="22" y1="25" x2="22" y2="11" stroke="#5E351D" stroke-width="1.8"/>
      <rect x="22" y="11" width="11" height="7" rx="1" fill="#008CD2" stroke="#004B87" stroke-width="0.9"/>
      <rect x="22" y="11" width="11" height="3.5" fill="#FFFFFF"/>
    </svg>`,
  },
  {
    id: "tegernsee-cow",
    nameDe: "Alm-Kuh · Tegernsee & Oberland",
    nameEn: "Alpine Cow · Tegernsee & Oberland",
    region: "Oberland · 747 m",
    factDe: "Auf den Almen rund um Tegernsee & Schliersee läuten im Sommer hunderte echte Kuhglocken!",
    factEn: "Hundreds of Alpine cows graze the lush meadows above Tegernsee and Schliersee every summer!",
    lat: 47.716,
    lon: 11.737,
    animClass: "poi-wiggle",
    size: 35,
    svg: `<svg viewBox="0 0 44 44" width="35" height="35">
      <circle cx="22" cy="22" r="20" fill="#ECF8F1" stroke="#2E8B57" stroke-width="2.4"/>
      <!-- Cute Cartoon Bavarian Cow Face -->
      <ellipse cx="12" cy="17" rx="4.5" ry="2.5" transform="rotate(-20 12 17)" fill="#8C5230"/>
      <ellipse cx="32" cy="17" rx="4.5" ry="2.5" transform="rotate(20 32 17)" fill="#8C5230"/>
      <path d="M14 14 Q13 9 16 11" fill="none" stroke="#E2C8A0" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M30 14 Q31 9 28 11" fill="none" stroke="#E2C8A0" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="22" cy="22" r="10.5" fill="#FFFFFF" stroke="#5E351D" stroke-width="1.4"/>
      <path d="M13 17 Q19 14 21 21 Q15 23 13 17 Z" fill="#8C5230"/>
      <ellipse cx="22" cy="27" rx="7.5" ry="5" fill="#F8C8C8" stroke="#C98888" stroke-width="1"/>
      <circle cx="19.5" cy="27" r="1.1" fill="#5E351D"/>
      <circle cx="24.5" cy="27" r="1.1" fill="#5E351D"/>
      <circle cx="18" cy="20.5" r="1.6" fill="#0F2438"/>
      <circle cx="26" cy="20.5" r="1.6" fill="#0F2438"/>
      <!-- Golden Cowbell -->
      <rect x="19" y="33" width="6" height="5" rx="1.5" fill="#E2A528" stroke="#8C5B0A" stroke-width="1"/>
    </svg>`,
  },
  {
    id: "schliersee",
    nameDe: "Skihütte · Schliersee & Spitzingsee",
    nameEn: "Mountain Hut · Schliersee & Spitzingsee",
    region: "Mangfallgebirge · 1.084 m",
    factDe: "Eines der beliebtesten Wochenend-Ziele ab München — in knapp einer Stunde mit der BRB erreichbar!",
    factEn: "One of München's favourite weekend mountain escapes — just an hour away by regional train!",
    lat: 47.734,
    lon: 11.88,
    animClass: "poi-bob-slow",
    size: 30,
    svg: `<svg viewBox="0 0 44 44" width="30" height="30">
      <circle cx="22" cy="22" r="20" fill="#EFF6FC" stroke="#004B87" stroke-width="2.4"/>
      <polygon points="8,24 22,12 36,24" fill="#FFFFFF" stroke="#004B87" stroke-width="1.6"/>
      <rect x="12" y="23" width="20" height="11" rx="1.5" fill="#A4643B" stroke="#5E351D" stroke-width="1.3"/>
      <rect x="15" y="26" width="5" height="5" rx="0.8" fill="#FFD65A"/>
      <rect x="24" y="26" width="5" height="8" rx="0.8" fill="#5E351D"/>
    </svg>`,
  },
  {
    id: "chiemsee",
    nameDe: "Schloss Herrenchiemsee · Bayerisches Meer",
    nameEn: "Schloss Herrenchiemsee · Chiemsee",
    region: "Chiemgau · 518 m",
    factDe: "König Ludwig II. ließ hier sein bayerisches Versailles mitten auf der Herreninsel errichten!",
    factEn: "King Ludwig II built his Bavarian homage to Versailles right on Herreninsel island!",
    lat: 47.875,
    lon: 12.42,
    animClass: "poi-bob-slow",
    size: 35,
    svg: `<svg viewBox="0 0 44 44" width="35" height="35">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#008CD2" stroke-width="2.4"/>
      <path d="M4 29 Q22 25 40 29 L40 42 L4 42 Z" fill="#0E88C7"/>
      <ellipse cx="22" cy="29" rx="14" ry="4" fill="#3DA368"/>
      <!-- Golden Mini Palace -->
      <rect x="11" y="18" width="22" height="10" rx="1" fill="#F5D576" stroke="#8C5B0A" stroke-width="1.2"/>
      <rect x="17" y="14" width="10" height="14" fill="#FCE59A" stroke="#8C5B0A" stroke-width="1.2"/>
      <polygon points="15.5,14 22,9.5 28.5,14" fill="#004B87"/>
      <circle cx="22" cy="8.5" r="1.5" fill="#FFD65A"/>
    </svg>`,
  },
  {
    id: "koenigssee",
    nameDe: "St. Bartholomä · Königssee",
    nameEn: "St. Bartholomä · Königssee",
    region: "Berchtesgaden · 603 m",
    factDe: "Auf dem kristallklaren Königssee fahren seit 1909 ausschließlich lautlose Elektroboote!",
    factEn: "Only whisper-quiet electric boats have been allowed on crystal-clear Königssee since 1909!",
    lat: 47.555,
    lon: 12.976,
    animClass: "poi-bob-slow",
    size: 36,
    svg: `<svg viewBox="0 0 44 44" width="36" height="36">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#D94B5A" stroke-width="2.4"/>
      <path d="M4 30 Q22 27 40 30 L40 42 L4 42 Z" fill="#0A699E"/>
      <rect x="11" y="21" width="22" height="11" rx="1.5" fill="#FFFFFF" stroke="#475569" stroke-width="1.2"/>
      <circle cx="16.5" cy="18.5" r="4" fill="#D94B5A" stroke="#7A222D" stroke-width="1"/>
      <circle cx="27" cy="16.5" r="4.5" fill="#D94B5A" stroke="#7A222D" stroke-width="1"/>
      <line x1="27" y1="12" x2="27" y2="8.5" stroke="#E2A528" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="20" y="25" width="4" height="7" rx="2" fill="#7D492A"/>
    </svg>`,
  },
  {
    id: "zugspitze",
    nameDe: "Zugspitze · 2.962 m",
    nameEn: "Zugspitze Summit · 2,962 m",
    region: "Werdenfels · Höchster Gipfel",
    factDe: "Bei Föhn sieht man vom goldenen Gipfelkreuz über 400 Alpengipfel in vier Ländern!",
    factEn: "On a clear Föhn day, the golden summit cross reveals over 400 Alpine peaks across four countries!",
    lat: 47.4211,
    lon: 10.9854,
    animClass: "poi-sparkle",
    size: 38,
    svg: `<svg viewBox="0 0 44 44" width="38" height="38">
      <circle cx="22" cy="22" r="20" fill="#EFF6FC" stroke="#E2A528" stroke-width="2.6"/>
      <polygon points="6,34 22,13 38,34" fill="#2B5E8A" stroke="#123A5C" stroke-width="1.2"/>
      <polygon points="22,13 28,34 38,34" fill="#17446B"/>
      <polygon points="22,13 15.5,21.5 19.5,20 22.5,22.5 26,20.2 28.8,21.5" fill="#FFFFFF"/>
      <line x1="22" y1="13" x2="22" y2="5.5" stroke="#E2A528" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="18.2" y1="8.8" x2="25.8" y2="8.8" stroke="#E2A528" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="32" cy="11" r="1.8" fill="#FFD65A"/>
      <circle cx="12" cy="13" r="1.4" fill="#FFD65A"/>
    </svg>`,
  },
  {
    id: "neuschwanstein",
    nameDe: "Schloss Neuschwanstein · Füssen",
    nameEn: "Schloss Neuschwanstein · Füssen",
    region: "Ostallgäu · 965 m",
    factDe: "Das berühmteste Märchenschloss der Welt inspirierte sogar das Disney-Logo!",
    factEn: "The world's most iconic fairytale castle even inspired the classic Disney castle logo!",
    lat: 47.5576,
    lon: 10.7498,
    animClass: "poi-sparkle",
    size: 36,
    svg: `<svg viewBox="0 0 44 44" width="36" height="36">
      <circle cx="22" cy="22" r="20" fill="#EFF6FC" stroke="#004B87" stroke-width="2.4"/>
      <rect x="11" y="21" width="22" height="12" rx="1.5" fill="#FFFFFF" stroke="#475569" stroke-width="1.2"/>
      <rect x="13" y="13" width="5.5" height="20" fill="#FFFFFF" stroke="#475569" stroke-width="1.1"/>
      <polygon points="11.8,13.5 15.75,6.5 19.7,13.5" fill="#004B87"/>
      <rect x="25.5" y="15" width="5" height="18" fill="#FFFFFF" stroke="#475569" stroke-width="1.1"/>
      <polygon points="24.5,15.5 28,9.5 31.5,15.5" fill="#008CD2"/>
      <circle cx="33" cy="10" r="1.8" fill="#FFD65A"/>
    </svg>`,
  },
  {
    id: "allgaeu-kaese",
    nameDe: "Allgäuer Bergkäse · Oberstdorf",
    nameEn: "Allgäu Mountain Cheese · Oberstdorf",
    region: "Oberallgäu · 813 m",
    factDe: "In den Allgäuer Sennereien reift der würzige Bergkäse oft über 14 Monate!",
    factEn: "In Allgäu mountain dairies, rich hay-milk Bergkäse often ages for over 14 months!",
    lat: 47.45,
    lon: 10.28,
    animClass: "poi-wiggle",
    size: 33,
    svg: `<svg viewBox="0 0 44 44" width="33" height="33">
      <circle cx="22" cy="22" r="20" fill="#FFF8E6" stroke="#E2A528" stroke-width="2.4"/>
      <!-- Cartoon Swiss/Allgäu Cheese Wedge -->
      <polygon points="9,28 24,13 36,20 36,30 9,30" fill="#FFD65A" stroke="#8C5B0A" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="9,28 36,20 36,30 9,30" fill="#F2B82E" stroke="#8C5B0A" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="19" cy="26" r="2.2" fill="#D98B14"/>
      <circle cx="28" cy="25" r="2.6" fill="#D98B14"/>
      <circle cx="24" cy="20" r="1.6" fill="#E2A528"/>
    </svg>`,
  },
  {
    id: "lindau",
    nameDe: "Leuchtturm & Löwe · Lindau",
    nameEn: "Lighthouse & Lion · Lindau (Bodensee)",
    region: "Bodensee · 401 m",
    factDe: "Der einzige Leuchtturm Bayerns bewacht die Hafeneinfahrt der Insel Lindau!",
    factEn: "Bayern's only lighthouse guards the historic island harbour of Lindau on the Bodensee!",
    lat: 47.5435,
    lon: 9.6838,
    animClass: "poi-sparkle",
    size: 34,
    svg: `<svg viewBox="0 0 44 44" width="34" height="34">
      <circle cx="22" cy="22" r="20" fill="#E3F5FD" stroke="#008CD2" stroke-width="2.4"/>
      <polygon points="24,13 40,8 40,18" fill="#FFD65A" fill-opacity="0.5"/>
      <path d="M4 30 Q22 26 40 30 L40 42 L4 42 Z" fill="#0E88C7"/>
      <polygon points="16,31 18.5,14 24.5,14 27,31" fill="#FFFDF7" stroke="#6E472B" stroke-width="1.3"/>
      <rect x="18" y="11" width="7" height="3.5" fill="#FFD65A" stroke="#8C5B0A" stroke-width="1"/>
      <polygon points="17,11.5 21.5,6.5 26,11.5" fill="#D94B5A"/>
    </svg>`,
  },
  {
    id: "innsbruck-at",
    nameDe: "Goldenes Dachl · Innsbruck (AT)",
    nameEn: "Goldenes Dachl · Innsbruck (Tirol)",
    region: "Tirol · Österreich",
    factDe: "Direkt über den Brenner-Korridor: 2.657 feuervergoldete Kupferschindeln glänzen mitten in Tirol!",
    factEn: "Just across the Tirol border: 2,657 fire-gilded copper tiles gleam in Innsbruck's old town!",
    lat: 47.269,
    lon: 11.404,
    animClass: "poi-bob-slow",
    size: 30,
    svg: `<svg viewBox="0 0 44 44" width="30" height="30">
      <circle cx="22" cy="22" r="20" fill="#FDF2F4" stroke="#B83B4B" stroke-width="2.2"/>
      <rect x="12" y="21" width="20" height="12" rx="1.5" fill="#FFFDF7" stroke="#7A5A3E" stroke-width="1.2"/>
      <polygon points="9,21 22,11 35,21" fill="#F2B82E" stroke="#8C5B0A" stroke-width="1.3"/>
      <rect x="16" y="25" width="4" height="5" fill="#004B87"/>
      <rect x="24" y="25" width="4" height="5" fill="#004B87"/>
    </svg>`,
  },
  {
    id: "brauneck-almhuette",
    nameDe: "Almhütte · Lenggries & Brauneck",
    nameEn: "Timber Almhütte · Lenggries & Brauneck",
    region: "Isarwinkel · 1.555 m",
    factDe: "Auf urigen Holzhütten im Isarwinkel duftet es nach Kaiserschmarrn und frischer Almmilch!",
    factEn: "Cozy weathered timber huts above Lenggries serve fresh Kaiserschmarrn and cold Alpine milk!",
    lat: 47.665,
    lon: 11.525,
    animClass: "poi-bob-slow",
    size: 32,
    svg: `<svg viewBox="0 0 44 44" width="32" height="32">
      <circle cx="22" cy="22" r="20" fill="#FBF6EC" stroke="#8C5230" stroke-width="2.4"/>
      <path d="M4 31 Q22 24 40 31 L40 42 L4 42 Z" fill="#4E8A44"/>
      <rect x="11" y="20" width="22" height="12" rx="1.5" fill="#9A562E" stroke="#5A2F16" stroke-width="1.3"/>
      <line x1="11" y1="24" x2="33" y2="24" stroke="#6E3B1D" stroke-width="1"/>
      <line x1="11" y1="28" x2="33" y2="28" stroke="#6E3B1D" stroke-width="1"/>
      <polygon points="8,21 22,10.5 36,21" fill="#6E3B1D" stroke="#452310" stroke-width="1.2"/>
      <rect x="14.5" y="24" width="4.5" height="4" fill="#FFE699" stroke="#5A2F16" stroke-width="0.9"/>
      <rect x="24" y="24" width="5" height="8" fill="#5A2F16"/>
      <circle cx="29" cy="11" r="2" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="32" cy="8.5" r="1.4" fill="#FFFFFF" opacity="0.6"/>
    </svg>`,
  },
  {
    id: "allgaeu-alm-kuehe",
    nameDe: "Braunvieh-Herde · Immenstadt & Allgäu",
    nameEn: "Grazing Alpine Herd · Immenstadt & Allgäu",
    region: "Oberallgäu · 731 m",
    factDe: "Im Herbst ziehen die geschmückten Kühe beim Allgäuer Viehscheid mit Blumenkränzen ins Tal!",
    factEn: "Each autumn, flower-crowned cows parade down from the high meadows in the Allgäu Viehscheid!",
    lat: 47.56,
    lon: 10.22,
    animClass: "poi-wiggle",
    size: 33,
    svg: `<svg viewBox="0 0 44 44" width="33" height="33">
      <circle cx="22" cy="22" r="20" fill="#F2F8EE" stroke="#2C6B43" stroke-width="2.4"/>
      <path d="M4 28 Q22 23 40 28 L40 42 L4 42 Z" fill="#5C913B"/>
      <!-- Grazing Cow Silhouette -->
      <ellipse cx="22" cy="23" rx="10" ry="6" fill="#FFFFFF" stroke="#5A341C" stroke-width="1.3"/>
      <path d="M18 18 Q24 17 25 24 Q20 25 18 18 Z" fill="#8C5230"/>
      <circle cx="12.5" cy="21" r="4.2" fill="#FFFFFF" stroke="#5A341C" stroke-width="1.2"/>
      <ellipse cx="10.5" cy="23" rx="2.5" ry="1.8" fill="#F6C5C5"/>
      <line x1="16" y1="28" x2="16" y2="34" stroke="#5A341C" stroke-width="2" stroke-linecap="round"/>
      <line x1="20" y1="28" x2="20" y2="34" stroke="#5A341C" stroke-width="2" stroke-linecap="round"/>
      <line x1="25" y1="28" x2="25" y2="34" stroke="#5A341C" stroke-width="2" stroke-linecap="round"/>
      <line x1="29" y1="28" x2="29" y2="34" stroke="#5A341C" stroke-width="2" stroke-linecap="round"/>
      <rect x="11.5" y="25.5" width="3.2" height="3" rx="0.8" fill="#D4962A"/>
    </svg>`,
  },
  {
    id: "chiemgau-fichtenwald",
    nameDe: "Bergwald & Holz-Stigl · Chiemgau",
    nameEn: "Spruce Forest & Wooden Stigl · Chiemgau",
    region: "Chiemgau · 656 m",
    factDe: "Über hölzerne Stigl-Überstiege wandert man mitten durch duftende Fichtenwälder und Kuhweiden!",
    factEn: "Wooden Stigl pasture stiles carry hikers right through fragrant spruce woods and cow meadows!",
    lat: 47.76,
    lon: 12.64,
    animClass: "poi-bob-slow",
    size: 32,
    svg: `<svg viewBox="0 0 44 44" width="32" height="32">
      <circle cx="22" cy="22" r="20" fill="#F2F8EE" stroke="#2C6B43" stroke-width="2.4"/>
      <polygon points="14,32 20,12 26,32" fill="#235736"/>
      <polygon points="22,33 28.5,14 35,33" fill="#2F7247"/>
      <polygon points="8,33 14,17 20,33" fill="#3C8754"/>
      <rect x="19" y="31" width="2.2" height="5" fill="#6E3B1D"/>
      <rect x="27.5" y="32" width="2.2" height="4" fill="#6E3B1D"/>
      <!-- Tiny Wooden Stigl -->
      <line x1="16" y1="36" x2="21" y2="27" stroke="#D4962A" stroke-width="2" stroke-linecap="round"/>
      <line x1="28" y1="36" x2="23" y2="27" stroke="#D4962A" stroke-width="2" stroke-linecap="round"/>
      <line x1="18" y1="32" x2="26" y2="32" stroke="#F6DEC0" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "murnauer-scheune",
    nameDe: "Heustadl & Moos · Murnau",
    nameEn: "Timber Hay Barn & Moor · Murnau",
    region: "Blaues Land · 688 m",
    factDe: "Im Murnauer Moos stehen dutzende jahrhundertealte Holzhütten und Heustadl vor dem Wetterstein!",
    factEn: "Dozens of weathered timber hay barns dot the Murnauer Moos beneath the Wetterstein peaks!",
    lat: 47.675,
    lon: 11.2,
    animClass: "poi-bob-slow",
    size: 31,
    svg: `<svg viewBox="0 0 44 44" width="31" height="31">
      <circle cx="22" cy="22" r="20" fill="#FBF6EC" stroke="#9A562E" stroke-width="2.4"/>
      <path d="M4 31 Q22 25 40 31 L40 42 L4 42 Z" fill="#6CA146"/>
      <rect x="10" y="21" width="24" height="12" rx="1" fill="#A86832" stroke="#5A3016" stroke-width="1.3"/>
      <polygon points="7.5,21.5 22,12 36.5,21.5" fill="#7D4322" stroke="#4A2510" stroke-width="1.2"/>
      <rect x="18" y="24" width="8" height="9" fill="#5A3016"/>
      <line x1="18" y1="24" x2="26" y2="33" stroke="#C98A4B" stroke-width="1.2"/>
      <line x1="26" y1="24" x2="18" y2="33" stroke="#C98A4B" stroke-width="1.2"/>
      <ellipse cx="33" cy="31" rx="4" ry="2.6" fill="#E6C25A" stroke="#9A721C" stroke-width="0.9"/>
    </svg>`,
  },
];
