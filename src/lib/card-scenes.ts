import type { StiglQuestion } from "@/types/game";

export interface CardScene {
  id:
    | "meadow"
    | "lakes"
    | "woods"
    | "berghuette"
    | "dorf"
    | "farm"
    | "gipfel";
  src: string;
  labelDe: string;
  labelEn: string;
}

export const BAVARIAN_CARD_SCENES: CardScene[] = [
  {
    id: "meadow",
    src: "/art/ui/card-meadow.webp",
    labelDe: "Almweide & Kühe",
    labelEn: "Alpine Pasture & Cows",
  },
  {
    id: "lakes",
    src: "/art/ui/scene-lakes.webp",
    labelDe: "Oberbayern-See & Bootshaus",
    labelEn: "Oberbayern Lake & Boathouse",
  },
  {
    id: "woods",
    src: "/art/ui/scene-woods.webp",
    labelDe: "Bergwald & Stigl",
    labelEn: "Spruce Woods & Stigl",
  },
  {
    id: "berghuette",
    src: "/art/ui/scene-berghuette.webp",
    labelDe: "Almhütte & Gipfel",
    labelEn: "Alpine Berghütte",
  },
  {
    id: "dorf",
    src: "/art/ui/scene-dorf-maibaum.webp",
    labelDe: "Dorf & Maibaum",
    labelEn: "Bavarian Village & Maibaum",
  },
  {
    id: "farm",
    src: "/art/ui/scene-allgaeu-farm.webp",
    labelDe: "Bauernhof & Heustadl",
    labelEn: "Allgäu Farmhouse & Cows",
  },
  {
    id: "gipfel",
    src: "/art/ui/scene-gipfel-alpen.webp",
    labelDe: "Gipfelkreuz & Steinadler",
    labelEn: "Alpine Summit & Eagle",
  },
];

const SCENE_BY_ID: Record<CardScene["id"], CardScene> = Object.fromEntries(
  BAVARIAN_CARD_SCENES.map((s) => [s.id, s])
) as Record<CardScene["id"], CardScene>;

function preferredSceneOrder(q: StiglQuestion): CardScene["id"][] {
  const text = `${q.prompt} ${q.promptEn ?? ""} ${q.category}`.toLowerCase();

  if (
    /see|fluss|isar|inn|lech|bodensee|ammeer|chiem|tegern|schlier|starnberg|wasser|schwimm|boot/.test(
      text
    )
  ) {
    return ["lakes", "gipfel", "berghuette", "woods", "meadow", "farm", "dorf"];
  }

  if (
    /gipfel|zugspitz|alpen|berg|kletter|wandern|hütte|alm|pass|joch|karwendel|wetterstein|watzmann/.test(
      text
    )
  ) {
    return ["berghuette", "gipfel", "woods", "farm", "meadow", "lakes", "dorf"];
  }

  if (
    /dorf|stadt|ort|schloss|kirche|maibaum|fest|tracht|dialekt|boarisch|brauchtum|wirtshaus|biergarten|brauerei|münchen|u-bahn|s-bahn/.test(
      text
    )
  ) {
    return ["dorf", "farm", "meadow", "lakes", "woods", "berghuette", "gipfel"];
  }

  if (
    /wald|baum|tier|vogel|pilz|sport|verein|ski|rad|pausenhof|kindheit|spiel/.test(
      text
    )
  ) {
    return ["woods", "meadow", "farm", "berghuette", "gipfel", "dorf", "lakes"];
  }

  if (/bauern|kuh|käse|milch|allgäu|essen|brotzeit|gebäck|kuchen|speis/.test(text)) {
    return ["farm", "meadow", "dorf", "berghuette", "woods", "lakes", "gipfel"];
  }

  switch (q.category) {
    case "Seen, Gipfel & Almen":
      return ["lakes", "gipfel", "berghuette", "woods", "farm", "meadow", "dorf"];
    case "Dialekt, Brauchtum & Feste":
    case "Biergärten, Brauereien & Wirtshaus":
      return ["dorf", "farm", "meadow", "woods", "lakes", "berghuette", "gipfel"];
    case "Orte, Schlösser & Regionen":
    case "München & Stadtteile":
      return ["dorf", "lakes", "farm", "woods", "berghuette", "gipfel", "meadow"];
    case "Sport, Berge & Vereine":
      return ["gipfel", "berghuette", "woods", "lakes", "meadow", "farm", "dorf"];
    case "Pausenhof & Kindheit":
      return ["woods", "meadow", "farm", "dorf", "lakes", "berghuette", "gipfel"];
    default:
      return ["farm", "meadow", "dorf", "woods", "lakes", "berghuette", "gipfel"];
  }
}

/**
 * Assigns a distinct Bavarian countryside illustration to every stage of a tour
 * (zero repeats across a 7-stage tour), matching each question's topic first.
 */
export function assignTourScenes(
  questions: StiglQuestion[],
  seedOffset = 0
): CardScene[] {
  const used = new Set<CardScene["id"]>();
  const rotatedFallback = BAVARIAN_CARD_SCENES.map(
    (_, i) =>
      BAVARIAN_CARD_SCENES[(i + Math.abs(seedOffset)) % BAVARIAN_CARD_SCENES.length]
  );

  return questions.map((q, idx) => {
    const prefs = preferredSceneOrder(q);
    // Slightly vary primary pick on different days so Day 1 vs Day 2 feel fresh
    const shiftedPrefs =
      seedOffset > 0 && idx % 2 === 1
        ? [prefs[1], prefs[0], ...prefs.slice(2)]
        : prefs;

    const matchId = shiftedPrefs.find((id) => !used.has(id));
    if (matchId) {
      used.add(matchId);
      return SCENE_BY_ID[matchId];
    }

    const fallback =
      rotatedFallback.find((s) => !used.has(s.id)) ??
      rotatedFallback[idx % rotatedFallback.length];
    used.add(fallback.id);
    return fallback;
  });
}
