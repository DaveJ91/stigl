import test from "node:test";
import assert from "node:assert/strict";
import { DAILY_PUZZLES } from "./puzzles.ts";
import { BAVARIA_ROUTES } from "./routes.ts";
import { normalizeGerman } from "../lib/matcher.ts";

test("14 daily puzzles each have 7 stages and valid routes", () => {
  assert.equal(DAILY_PUZZLES.length, 14);
  const seenDays = new Set<number>();

  for (const puzzle of DAILY_PUZZLES) {
    assert.ok(!seenDays.has(puzzle.dayNumber), `Duplicate day ${puzzle.dayNumber}`);
    seenDays.add(puzzle.dayNumber);
    assert.ok(BAVARIA_ROUTES[puzzle.routeId], `Invalid route ${puzzle.routeId}`);
    assert.equal(
      puzzle.questions.length,
      7,
      `Day ${puzzle.dayNumber} must have 7 questions`
    );

    for (const q of puzzle.questions) {
      assert.ok(q.prompt.length > 10, `Short prompt in ${q.id}`);
      assert.ok(q.funFact.length > 15, `Short funFact in ${q.id}`);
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
