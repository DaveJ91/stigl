import test from "node:test";
import assert from "node:assert/strict";
import { matchAnswer, normalizeGerman, damerauLevenshtein } from "./matcher.ts";
import type { AnswerEntry } from "../types/game.ts";

const SAMPLE_LAKES: AnswerEntry[] = [
  { label: "Starnberger See", aliases: ["Starnberger", "Würmsee"], tier: 1 },
  { label: "Tegernsee", tier: 2 },
  { label: "Königssee", aliases: ["Konigssee"], tier: 3 },
  { label: "Kochelsee", aliases: ["Kochel"], tier: 4 },
  { label: "Wörthsee", tier: 5 },
  { label: "Barmsee", tier: 6 },
];

const SAMPLE_TOWNS: AnswerEntry[] = [
  { label: "München", aliases: ["Minga", "Munich"], tier: 1 },
  { label: "Bad Tölz", aliases: ["Tölz"], tier: 2 },
  { label: "Füssen", tier: 3 },
  { label: "Schloss Neuschwanstein", aliases: ["Neuschwanstein"], tier: 1 },
];

test("normalizeGerman folds umlauts, eszett, and punctuation", () => {
  assert.equal(normalizeGerman("Bad Tölz"), "bad toelz");
  assert.equal(normalizeGerman("Füssen"), "fuessen");
  assert.equal(normalizeGerman("Weißwurst!"), "weisswurst");
  assert.equal(normalizeGerman("St.-Bartholomä"), "st bartholomae");
});

test("damerauLevenshtein handles transpositions cleanly", () => {
  assert.equal(damerauLevenshtein("muenchen", "meunchen"), 1);
  assert.equal(damerauLevenshtein("tegernsee", "tegrensee"), 1);
});

test("matches umlauts, plain ASCII, and aliases seamlessly", () => {
  assert.equal(matchAnswer("Königssee", SAMPLE_LAKES)?.entry.label, "Königssee");
  assert.equal(matchAnswer("Koenigssee", SAMPLE_LAKES)?.entry.label, "Königssee");
  assert.equal(matchAnswer("Konigssee", SAMPLE_LAKES)?.entry.label, "Königssee");
  assert.equal(matchAnswer("Wörthsee", SAMPLE_LAKES)?.entry.label, "Wörthsee");
  assert.equal(matchAnswer("Worthsee", SAMPLE_LAKES)?.entry.label, "Wörthsee");
  assert.equal(matchAnswer("Minga", SAMPLE_TOWNS)?.entry.label, "München");
  assert.equal(matchAnswer("Fussen", SAMPLE_TOWNS)?.entry.label, "Füssen");
  assert.equal(matchAnswer("Bad Tolz", SAMPLE_TOWNS)?.entry.label, "Bad Tölz");
});

test("strips prefixes like Bad and Schloss without failing", () => {
  assert.equal(matchAnswer("Tölz", SAMPLE_TOWNS)?.entry.label, "Bad Tölz");
  assert.equal(
    matchAnswer("Neuschwanstein", SAMPLE_TOWNS)?.entry.label,
    "Schloss Neuschwanstein"
  );
});

test("forgives realistic typos on longer names", () => {
  const m1 = matchAnswer("Starnbrger See", SAMPLE_LAKES);
  assert.equal(m1?.entry.label, "Starnberger See");
  assert.equal(m1?.exact, false);

  const m2 = matchAnswer("Tegnersee", SAMPLE_LAKES);
  assert.equal(m2?.entry.label, "Tegernsee");
  assert.equal(m2?.distanceKm, 12);
});

test("rejects unrelated or too-short inputs", () => {
  assert.equal(matchAnswer("a", SAMPLE_LAKES), null);
  assert.equal(matchAnswer("Atlantik", SAMPLE_LAKES), null);
  assert.equal(matchAnswer("Gardasee", SAMPLE_LAKES), null);
});

test("matches German street abbreviations, St./Sankt, and U-Bahnhof prefixes", () => {
  const stations: AnswerEntry[] = [
    { label: "Giselastraße", tier: 2 },
    { label: "Machtlfinger Straße", tier: 6 },
    { label: "St.-Quirin-Platz", tier: 5 },
    { label: "Frankfurter Ring", tier: 4 },
  ];
  assert.equal(matchAnswer("Giselastr.", stations)?.entry.label, "Giselastraße");
  assert.equal(matchAnswer("Giselastr", stations)?.entry.label, "Giselastraße");
  assert.equal(matchAnswer("Machtlfinger Str.", stations)?.entry.label, "Machtlfinger Straße");
  assert.equal(matchAnswer("Sankt Quirin Platz", stations)?.entry.label, "St.-Quirin-Platz");
  assert.equal(matchAnswer("U-Bahnhof Frankfurter Ring", stations)?.entry.label, "Frankfurter Ring");

  const plates: AnswerEntry[] = [
    { label: "M", aliases: ["München"], tier: 1 },
    { label: "A", aliases: ["Augsburg"], tier: 1 },
  ];
  assert.equal(matchAnswer("M", plates)?.entry.label, "M");
  assert.equal(matchAnswer("A", plates)?.entry.label, "A");
});

test("matches English translations and geographic patterns seamlessly", () => {
  assert.equal(matchAnswer("Lake Starnberg", SAMPLE_LAKES)?.entry.label, "Starnberger See");
  assert.equal(matchAnswer("Lake Barmsee", SAMPLE_LAKES)?.entry.label, "Barmsee");
  assert.equal(matchAnswer("Lake Tegern", SAMPLE_LAKES)?.entry.label, "Tegernsee");
  assert.equal(matchAnswer("Neuschwanstein Castle", SAMPLE_TOWNS)?.entry.label, "Schloss Neuschwanstein");

  const foods: AnswerEntry[] = [
    { label: "Schweinsbraten", tier: 1 },
    { label: "Schweinshaxe", tier: 2 },
    { label: "Weißwurst", tier: 1 },
    { label: "Steinadler", tier: 6 },
    { label: "Schneewittchen", tier: 1 },
    { label: "Riesenrad", tier: 1 },
    { label: "Partnachklamm", tier: 1 },
  ];
  assert.equal(matchAnswer("Pork Roast", foods)?.entry.label, "Schweinsbraten");
  assert.equal(matchAnswer("Pork Knuckle", foods)?.entry.label, "Schweinshaxe");
  assert.equal(matchAnswer("White Sausage", foods)?.entry.label, "Weißwurst");
  assert.equal(matchAnswer("Golden Eagle", foods)?.entry.label, "Steinadler");
  assert.equal(matchAnswer("Snow White", foods)?.entry.label, "Schneewittchen");
  assert.equal(matchAnswer("Ferris Wheel", foods)?.entry.label, "Riesenrad");
  assert.equal(matchAnswer("Partnach Gorge", foods)?.entry.label, "Partnachklamm");
});
