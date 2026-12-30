import type { AnswerEntry } from "../types/game";
import { getTierDistance } from "./tiers";

const COMMON_PREFIXES = [
  "der ",
  "die ",
  "das ",
  "st ",
  "sankt ",
  "bad ",
  "schloss ",
  "kloster ",
  "burg ",
  "brauerei ",
  "braeu ",
  "fc ",
  "tsv ",
  "spvgg ",
  "sv ",
  "ehc ",
  "sc ",
  "vfb ",
];

/**
 * Primary German & Bairisch normalizer (umlauts folded to ae/oe/ue, ß -> ss).
 */
export function normalizeGerman(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`"„“”.,:;!?()/\\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Secondary ASCII-stripped normalizer (ä -> a, ö -> o, ü -> u, ß -> ss)
 * so users typing "Munchen", "Bad Tolz", "Fussen", "Konigssee" match seamlessly.
 */
export function normalizePlain(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`"„“”.,:;!?()/\\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripLeadingPrefix(norm: string): string {
  for (const prefix of COMMON_PREFIXES) {
    if (norm.startsWith(prefix) && norm.length > prefix.length + 2) {
      return norm.slice(prefix.length).trim();
    }
  }
  return norm;
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance for typo tolerance
 * including adjacent transpositions like "Müncehn" -> "München".
 */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1); // transposition
      }
    }
  }
  return dp[m][n];
}

function maxAllowedEdits(len: number): number {
  if (len <= 3) return 0;
  if (len <= 7) return 1;
  return 2;
}

export interface MatchResult {
  entry: AnswerEntry;
  distanceKm: number;
  exact: boolean;
  editDistance: number;
}

/**
 * Matches free-text German/Bairisch input against a question's answer list.
 * - Exact normalized match wins immediately.
 * - Otherwise picks the closest typo-tolerant match within length-scaled edit distance.
 * - On equal edit distance, prefers the more common tier (lower tier number) as collision guard.
 */
export function matchAnswer(
  input: string,
  answers: AnswerEntry[],
  stripPrefixes = true
): MatchResult | null {
  const normG = normalizeGerman(input);
  const normP = normalizePlain(input);
  if (!normG || normG.length < 2) return null;

  const inputVariants = new Set<string>([normG, normP]);
  if (stripPrefixes) {
    inputVariants.add(stripLeadingPrefix(normG));
    inputVariants.add(stripLeadingPrefix(normP));
  }

  // Pass 1: exact normalized match
  for (const entry of answers) {
    const candidates = [entry.label, ...(entry.aliases ?? [])];
    for (const cand of candidates) {
      const cg = normalizeGerman(cand);
      const cp = normalizePlain(cand);
      const candSet = new Set<string>([cg, cp]);
      if (stripPrefixes) {
        candSet.add(stripLeadingPrefix(cg));
        candSet.add(stripLeadingPrefix(cp));
      }
      for (const iv of inputVariants) {
        if (candSet.has(iv)) {
          return {
            entry,
            distanceKm: getTierDistance(entry.tier),
            exact: true,
            editDistance: 0,
          };
        }
      }
    }
  }

  // Pass 2: length-scaled fuzzy match with collision guard
  let best: MatchResult | null = null;

  for (const entry of answers) {
    const candidates = [entry.label, ...(entry.aliases ?? [])];
    for (const cand of candidates) {
      const cg = normalizeGerman(cand);
      const cp = normalizePlain(cand);
      const candForms = stripPrefixes
        ? [cg, cp, stripLeadingPrefix(cg), stripLeadingPrefix(cp)]
        : [cg, cp];

      for (const iv of inputVariants) {
        for (const cf of candForms) {
          if (!cf || Math.abs(iv.length - cf.length) > 2) continue;
          const limit = maxAllowedEdits(Math.min(iv.length, cf.length));
          if (limit === 0) continue;

          const dist = damerauLevenshtein(iv, cf);
          if (dist <= limit) {
            if (
              !best ||
              dist < best.editDistance ||
              (dist === best.editDistance && entry.tier < best.entry.tier)
            ) {
              best = {
                entry,
                distanceKm: getTierDistance(entry.tier),
                exact: false,
                editDistance: dist,
              };
            }
          }
        }
      }
    }
  }

  return best;
}
