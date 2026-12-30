import test from "node:test";
import assert from "node:assert/strict";
import { DAILY_PUZZLES, createRandomMixPuzzle } from "./puzzles.ts";
import { BAVARIA_ROUTES } from "./routes.ts";
import { BILINGUAL_ANSWER_ALIASES } from "./bilingual-aliases.ts";
import { matchAnswer, normalizeGerman } from "../lib/matcher.ts";

test("21 daily puzzles each have 7 stages, valid routes, all 6 tiers, and EN translations", () => {
  assert.equal(DAILY_PUZZLES.length, 21);
  const seenDays = new Set<number>();

  for (const puzzle of DAILY_PUZZLES) {
    assert.ok(!seenDays.has(puzzle.dayNumber), `Duplicate day ${puzzle.dayNumber}`);
    seenDays.add(puzzle.dayNumber);
    assert.ok(BAVARIA_ROUTES[puzzle.routeId], `Invalid route ${puzzle.routeId}`);
    assert.ok(puzzle.titleEn && puzzle.titleEn.length > 3, `Missing titleEn for day ${puzzle.dayNumber}`);
    assert.equal(
      puzzle.questions.length,
      7,
      `Day ${puzzle.dayNumber} must have 7 questions`
    );

    for (const q of puzzle.questions) {
      assert.ok(q.prompt.length > 10, `Short prompt in ${q.id}`);
      assert.ok(q.promptEn && q.promptEn.length > 10, `Missing promptEn in ${q.id}`);
      assert.ok(q.funFact.length > 15, `Short funFact in ${q.id}`);
      assert.ok(q.funFactEn && q.funFactEn.length > 15, `Missing funFactEn in ${q.id}`);
      assert.ok(q.answers.length >= 12, `Too few answers in ${q.id}`);

      const tiersPresent = new Set(q.answers.map((a) => a.tier));
      for (const t of [1, 2, 3, 4, 5, 6] as const) {
        assert.ok(
          tiersPresent.has(t),
          `Question ${q.id} missing rarity tier ${t}`
        );
      }

      const labels = new Set<string>();
      for (const a of q.answers) {
        const key = normalizeGerman(a.label);
        assert.ok(
          !labels.has(key),
          `Duplicate canonical answer "${a.label}" in ${q.id}`
        );
        labels.add(key);
      }
    }
  }
});

test("createRandomMixPuzzle builds a valid 7-stage mixed tour", () => {
  const mix = createRandomMixPuzzle();
  assert.equal(mix.isRandomMix, true);
  assert.equal(mix.questions.length, 7);
  assert.ok(BAVARIA_ROUTES[mix.routeId]);
});

test("Munich U-Bahn question includes all 96 stations including Milbertshofen & Petuelring", () => {
  const day2 = DAILY_PUZZLES.find((p) => p.dayNumber === 2);
  const ubahn = day2?.questions.find((q) => q.id === "d2-q2");
  assert.ok(ubahn, "d2-q2 missing");
  assert.equal(ubahn.answers.length, 96, `Expected 96 U-Bahn stations, got ${ubahn.answers.length}`);

  for (const sample of [
    "Milbertshofen",
    "Petuelring",
    "Frankfurter Ring",
    "OEZ",
    "Giselastr.",
    "U-Bahnhof Am Hart",
    "Sankt Quirin Platz",
    "Moosacher St.-Martins-Platz",
    "Haderner Stern",
    "Therese-Giehse-Allee",
    "Basler Str.",
  ]) {
    assert.ok(matchAnswer(sample, ubahn.answers), `U-Bahn station not recognized: ${sample}`);
  }
});

test("English prompts keep Bavarian place names in German & accept English answers", () => {
  const forbidden = /Upper Bavaria|Southern Bavaria|Lake Starnberg|Lake Constance|Lake Ammersee|Lake Chiemsee|Lake Königssee/;
  for (const p of DAILY_PUZZLES) {
    assert.ok(!forbidden.test(p.titleEn ?? ""), `Anglicized place name in titleEn: ${p.titleEn}`);
    for (const q of p.questions) {
      assert.ok(!forbidden.test(q.promptEn ?? ""), `Anglicized place name in ${q.id} promptEn: ${q.promptEn}`);
      assert.ok(!forbidden.test(q.funFactEn ?? ""), `Anglicized place name in ${q.id} funFactEn: ${q.funFactEn}`);
    }
  }

  // Spot-check English answers across diverse categories
  const byId = new Map(DAILY_PUZZLES.flatMap((p) => p.questions).map((q) => [q.id, q]));
  assert.ok(matchAnswer("Lake Constance", byId.get("d1-q1")!.answers));
  assert.ok(matchAnswer("Munich", byId.get("d1-q4")!.answers));
  assert.ok(matchAnswer("Central Station", byId.get("d2-q2")!.answers));
  assert.ok(matchAnswer("Andechs Abbey", byId.get("d2-q3")!.answers));
  assert.ok(matchAnswer("Pork Knuckle", byId.get("d2-q4")!.answers));
  assert.ok(matchAnswer("Danube River", byId.get("d2-q6")!.answers));
  assert.ok(matchAnswer("English Garden", byId.get("d5-q3")!.answers));
  assert.ok(matchAnswer("Golden Eagle", byId.get("d7-q3")!.answers));
  assert.ok(matchAnswer("Accordion", byId.get("d9-q5")!.answers));
  assert.ok(matchAnswer("Black Forest Cake", byId.get("d21-q3")!.answers));
  assert.ok(matchAnswer("Cinderella", byId.get("d19-q2")!.answers));
});

test("exhaustive QA: every single answer label and alias across all 147 questions resolves cleanly with zero collisions", () => {
  const issues: string[] = [];

  for (const p of DAILY_PUZZLES) {
    for (const q of p.questions) {
      const seenKeys = new Map<string, string>();

      for (const a of q.answers) {
        const m = matchAnswer(a.label, q.answers);
        if (!m || m.entry.label !== a.label) {
          issues.push(`${q.id}: label "${a.label}" resolved to "${m?.entry.label ?? "NULL"}"`);
        }

        const lk = normalizeGerman(a.label);
        if (seenKeys.has(lk) && seenKeys.get(lk) !== a.label) {
          issues.push(`${q.id}: label "${a.label}" collides with "${seenKeys.get(lk)}"`);
        }
        seenKeys.set(lk, a.label);

        const allAliases = [
          ...(a.aliases ?? []),
          ...(BILINGUAL_ANSWER_ALIASES[lk] ?? []),
        ];
        for (const al of allAliases) {
          const ma = matchAnswer(al, q.answers);
          if (!ma || ma.entry.label !== a.label) {
            issues.push(`${q.id}: alias "${al}" (for "${a.label}") resolved to "${ma?.entry.label ?? "NULL"}"`);
          }
          const nk = normalizeGerman(al);
          if (seenKeys.has(nk) && seenKeys.get(nk) !== a.label) {
            issues.push(`${q.id}: duplicate alias "${al}" on "${seenKeys.get(nk)}" and "${a.label}"`);
          }
          seenKeys.set(nk, a.label);
        }
      }
    }
  }

  assert.deepEqual(issues, [], `Found ${issues.length} QA collisions:\n${issues.join("\n")}`);
});
