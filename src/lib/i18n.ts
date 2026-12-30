import type { Locale, QuestionCategory, RarityTier } from "../types/game";

export const CATEGORY_LABELS_EN: Record<QuestionCategory, string> = {
  "München & Stadtteile": "Munich & Neighbourhoods",
  "Seen, Gipfel & Almen": "Lakes, Peaks & Alpine Huts",
  "Orte, Schlösser & Regionen": "Towns, Castles & Regions",
  "Biergärten, Brauereien & Wirtshaus": "Beer Gardens, Breweries & Food",
  "Dialekt, Brauchtum & Feste": "Dialect, Traditions & Festivals",
  "Sport, Berge & Vereine": "Sports, Mountains & Clubs",
  "Film, Musik & Alltag": "Film, Music & Everyday Life",
  "Pausenhof & Kindheit": "Schoolyard & Childhood",
  "Typisch Bayern-Alltag": "Everyday Bavaria Quirks",
};

export const TIER_EN: Record<
  RarityTier,
  { name: string; subtitle: string }
> = {
  0: { name: "Lost in Fog", subtitle: "Out of time or skipped" },
  1: { name: "Sparrow", subtitle: "Very common · Beer garden classic" },
  2: { name: "Red Squirrel", subtitle: "Popular · Englischer Garten" },
  3: { name: "Red Fox", subtitle: "Moderate · Isar & Foothills" },
  4: { name: "Alpine Marmot", subtitle: "Uncommon · High Meadows" },
  5: { name: "Chamois", subtitle: "Rare · Rocky Crags" },
  6: { name: "Golden Eagle", subtitle: "Ultra-rare · Summit Apex" },
};

export interface UiStrings {
  tagline: string;
  archive: string;
  stats: string;
  howToPlay: string;
  today: string;
  heroDesc: string;
  relaxedModeOn: string;
  timedModeOn: string;
  startTour: string;
  randomTour: string;
  viewResult: string;
  playAgain: string;
  rarityLadderTitle: string;
  stageOf: (n: number, total: number) => string;
  kmToNext: (km: number, name: string) => string;
  summitReached: string;
  relaxedPill: string;
  inputPlaceholder: string;
  submit: string;
  wrongGuess: (guess: string) => string;
  freeRetryHint: string;
  skip: string;
  hintBtn: (left: number) => string;
  hintReveal: (letter: string, len: number) => string;
  comboLabel: (n: number) => string;
  didYouKnow: string;
  rareEaglesTitle: string;
  nextStage: (n: number) => string;
  viewSummary: string;
  timedOutTitle: string;
  skippedTitle: string;
  tourCompleted: string;
  randomMixTitle: string;
  checkpointReached: string;
  wolpertingerUnlocked: string;
  wolpertingerSub: string;
  copyResult: string;
  copiedToast: string;
  nextTour: string;
  reviewTitle: string;
  reviewHint: string;
  yourPick: string;
  noMatch: string;
  mapReached: string;
  mapSouthBavaria: string;
  mapOberland: string;
  mapPosition: string;
  mapAtlas: string;
  mapTopo: string;
  mapWander: string;
  soundOn: string;
  soundOff: string;
  gipfelbuchTitle: string;
  toursStat: string;
  streakStat: string;
  bestKmStat: string;
  eaglesStat: string;
  totalHiked: string;
  spottedWildlife: string;
  achievementsTitle: string;
  climberRank: string;
  nextRankIn: (km: number, rank: string) => string;
  maxRankReached: string;
  archiveTitle: (n: number) => string;
  openStatus: string;
  rulesTitle: string;
  rule1Title: string;
  rule1Body: string;
  rule2Title: string;
  rule2Body: string;
  rule3Title: string;
  rule3Body: string;
  rulesTierHeading: string;
  wolpertingerRuleTitle: string;
  wolpertingerRuleBody: string;
  rulesCta: string;
  newAchievement: string;
}

const DE: UiStrings = {
  tagline: "Südbayern & Alpen-Quiz",
  archive: "Archiv",
  stats: "Gipfelbuch",
  howToPlay: "Anleitung",
  today: "Heute",
  heroDesc:
    "7 Etappen durch München, Oberbayern, Allgäu & die Alpen — von Pausenhof-Nostalgie bis Gipfelwissen. Finde die seltenste gültige Antwort!",
  relaxedModeOn: "Gemütlich-Modus (ohne Timer)",
  timedModeOn: "25-Sekunden-Modus aktiv",
  startTour: "Tour starten (7 Etappen)",
  randomTour: "Zufalls-Tour",
  viewResult: "Ergebnis",
  playAgain: "Nochmal",
  rarityLadderTitle: "Seltenheitsstufen pro Etappe",
  stageOf: (n, total) => `Etappe ${n} / ${total}`,
  kmToNext: (km, name) => `Noch ${km} km bis ${name}`,
  summitReached: "Gipfelziel erreicht!",
  relaxedPill: "Gemütlich",
  inputPlaceholder: "Seltene Antwort eintippen…",
  submit: "Prüfen",
  wrongGuess: (g) => `„${g}“ zählt leider nicht — kostet nix, probier weiter!`,
  freeRetryHint: "Erster Treffer loggt ein · Fehlversuche kosten nix!",
  skip: "Überspringen",
  hintBtn: (left) => `Kompass-Tipp (${left})`,
  hintReveal: (letter, len) =>
    `Kompass-Tipp: Ein starker Treffer beginnt mit „${letter}“ (${len} Buchstaben)`,
  comboLabel: (n) => `${n}× Serie!`,
  didYouKnow: "Wusstest du?",
  rareEaglesTitle: "Steinadler-Raritäten (+50 km):",
  nextStage: (n) => `Weiter zu Etappe ${n}`,
  viewSummary: "Tour-Auswertung ansehen",
  timedOutTitle: "Zeit abgelaufen",
  skippedTitle: "Übersprungen",
  tourCompleted: "abgeschlossen",
  randomMixTitle: "Zufalls-Mix",
  checkpointReached: "Etappenziel erreicht:",
  wolpertingerUnlocked: "Wolpertinger gesichtet!",
  wolpertingerSub: "Sondertrophäe freigeschaltet",
  copyResult: "Ergebnis kopieren",
  copiedToast: "Kopiert! Ab in die Gruppe",
  nextTour: "Nächste Tour",
  reviewTitle: "Deine 7 Etappen im Rückblick",
  reviewHint: "Klick für Steinadler-Tipps",
  yourPick: "Dein Tipp:",
  noMatch: "Kein Treffer",
  mapReached: "Erreicht:",
  mapSouthBavaria: "Südbayern",
  mapOberland: "Oberland",
  mapPosition: "Position",
  mapAtlas: "Atlas",
  mapTopo: "Alpen-Topo",
  mapWander: "Wanderkarte",
  soundOn: "Ton an",
  soundOff: "Ton aus",
  gipfelbuchTitle: "Dein Gipfelbuch",
  toursStat: "Touren",
  streakStat: "Serie",
  bestKmStat: "Rekord km",
  eaglesStat: "Steinadler",
  totalHiked: "Gesamt gewandert:",
  spottedWildlife: "Gesichtete Wildtiere",
  achievementsTitle: "Trophäen & Abzeichen",
  climberRank: "Bergsteiger-Rang",
  nextRankIn: (km, rank) => `Noch ${km} km bis „${rank}“`,
  maxRankReached: "Höchster Gipfelrang erreicht!",
  archiveTitle: (n) => `Stigl-Archiv (${n} Touren)`,
  openStatus: "Offen",
  rulesTitle: "So funktioniert Stigl",
  rule1Title: "Seltenheit zählt",
  rule1Body:
    "Jede Frage hat viele richtige Antworten. Je seltener dein Tipp, desto weiter wanderst du durch Südbayern!",
  rule2Title: "25 Sekunden Zeit",
  rule2Body:
    "7 Etappen pro Tag. Falsche Versuche kosten nichts — oder aktiviere den entspannten Gemütlich-Modus.",
  rule3Title: "Erster Treffer zählt",
  rule3Body:
    "Sobald eine Antwort passt, loggt sie ein. Umlaute, Tippfehler, Englisch & Bairisch werden verziehen.",
  rulesTierHeading: "Wildtiere & Etappen-Distanz (max. 350 km)",
  wolpertingerRuleTitle: "Wolpertinger-Sondertrophäe",
  wolpertingerRuleBody:
    "Schaffe mindestens 260 km oder 3× Steinadler in einer Tour!",
  rulesCta: "Verstanden — los geht’s!",
  newAchievement: "Neue Trophäe freigeschaltet:",
};

const EN: UiStrings = {
  tagline: "Bavaria & Alps Daily Trivia",
  archive: "Archive",
  stats: "Summit Log",
  howToPlay: "How to Play",
  today: "Today",
  heroDesc:
    "7 daily stages across Munich, Upper Bavaria, Allgäu & the Alps — from schoolyard nostalgia to deep local lore. Pick the rarest valid answer!",
  relaxedModeOn: "Relaxed Mode (no timer)",
  timedModeOn: "25-Second Timer active",
  startTour: "Start Tour (7 Stages)",
  randomTour: "Random Mix",
  viewResult: "View Result",
  playAgain: "Replay",
  rarityLadderTitle: "Wildlife Rarity Tiers per Stage",
  stageOf: (n, total) => `Stage ${n} / ${total}`,
  kmToNext: (km, name) => `${km} km left to ${name}`,
  summitReached: "Summit goal reached!",
  relaxedPill: "Relaxed",
  inputPlaceholder: "Type a rare answer…",
  submit: "Check",
  wrongGuess: (g) => `“${g}” didn't match — zero penalty, keep guessing!`,
  freeRetryHint: "First valid answer locks in · Wrong guesses cost nothing!",
  skip: "Skip",
  hintBtn: (left) => `Compass Hint (${left})`,
  hintReveal: (letter, len) =>
    `Compass Hint: A strong match starts with “${letter}” (${len} letters)`,
  comboLabel: (n) => `${n}× Streak!`,
  didYouKnow: "Did you know?",
  rareEaglesTitle: "Golden Eagle deep cuts (+50 km):",
  nextStage: (n) => `Continue to Stage ${n}`,
  viewSummary: "View Tour Summary",
  timedOutTitle: "Time's up",
  skippedTitle: "Skipped",
  tourCompleted: "completed",
  randomMixTitle: "Random Mix",
  checkpointReached: "Checkpoint reached:",
  wolpertingerUnlocked: "Wolpertinger spotted!",
  wolpertingerSub: "Mythical trophy unlocked",
  copyResult: "Copy Result",
  copiedToast: "Copied! Ready for the group chat",
  nextTour: "Next Tour",
  reviewTitle: "Your 7 Stages Recap",
  reviewHint: "Tap any stage for Golden Eagle tips",
  yourPick: "Your pick:",
  noMatch: "No match",
  mapReached: "Reached:",
  mapSouthBavaria: "S. Bavaria",
  mapOberland: "Oberland",
  mapPosition: "Position",
  mapAtlas: "Atlas",
  mapTopo: "Alps Topo",
  mapWander: "Trail Map",
  soundOn: "Sound on",
  soundOff: "Sound off",
  gipfelbuchTitle: "Your Summit Log",
  toursStat: "Tours",
  streakStat: "Streak",
  bestKmStat: "Best km",
  eaglesStat: "Eagles",
  totalHiked: "Total distance hiked:",
  spottedWildlife: "Spotted Wildlife",
  achievementsTitle: "Trophies & Badges",
  climberRank: "Mountaineer Rank",
  nextRankIn: (km, rank) => `${km} km to “${rank}”`,
  maxRankReached: "Highest Alpine rank reached!",
  archiveTitle: (n) => `Stigl Archive (${n} Tours)`,
  openStatus: "Open",
  rulesTitle: "How Stigl Works",
  rule1Title: "Rarity wins",
  rule1Body:
    "Every question has many right answers. The rarer your pick, the further you travel across Southern Bavaria!",
  rule2Title: "25 Seconds",
  rule2Body:
    "7 stages a day. Wrong guesses cost nothing — or toggle Relaxed Mode for untimed play.",
  rule3Title: "First hit locks in",
  rule3Body:
    "Your first valid answer locks in. Umlauts, typos, English & Bavarian dialect spellings are forgiven.",
  rulesTierHeading: "Wildlife & Stage Distance (max 350 km)",
  wolpertingerRuleTitle: "Wolpertinger Mythical Trophy",
  wolpertingerRuleBody:
    "Reach at least 260 km or spot 3× Golden Eagles in a single tour!",
  rulesCta: "Got it — let's hike!",
  newAchievement: "New trophy unlocked:",
};

export function getUi(locale: Locale): UiStrings {
  return locale === "en" ? EN : DE;
}

export function getCategoryLabel(
  category: QuestionCategory,
  locale: Locale
): string {
  return locale === "en" ? CATEGORY_LABELS_EN[category] : category;
}
