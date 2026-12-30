import test from "node:test";
import assert from "node:assert/strict";
import { DAILY_PUZZLES, createRandomMixPuzzle } from "./puzzles.ts";
import { BAVARIA_ROUTES } from "./routes.ts";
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
