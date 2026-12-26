import { expect, test } from "bun:test";

import { bn, parseNumber } from "./bn";
import { isMarked, toggleMark } from "./bookmarks";
import { CONTENT } from "./content";
import { PARA_STARTS, SURAHS, surah, surahTitle } from "./quran";
import { excerpt, search } from "./search";
import { clampSize, DEFAULT_SIZE, SIZE } from "./sizes";
import { SURAH_ART } from "./surahArt";
import { plainText, TAFSIR, tafsirStart } from "./tafsir";

test("the mushaf has 114 surahs and 6236 ayahs", () => {
  expect(SURAHS.length).toBe(114);
  expect(SURAHS.reduce((sum, s) => sum + s.ayahs, 0)).toBe(6236);
  expect(SURAHS.every((s) => s.bn && s.ar && s.ayahs > 0)).toBe(true);
  expect(SURAHS.filter((s) => s.place === "madani").length).toBe(28);
});

test("every para starts on an ayah that exists, in order", () => {
  expect(PARA_STARTS.length).toBe(30);
  let before = 0;
  for (const [s, a] of PARA_STARTS) {
    expect(a).toBeLessThanOrEqual(surah(s)?.ayahs ?? 0);
    const position = s * 1000 + a;
    expect(position).toBeGreaterThan(before);
    before = position;
  }
});

test("each surah with text has exactly its number of ayahs", () => {
  for (const [id, content] of Object.entries(CONTENT)) expect(content?.ayahs.length).toBe(surah(Number(id))?.ayahs);
});

test("numbers are shown and read in Bangla digits", () => {
  expect(bn(286)).toBe("২৮৬");
  expect(parseNumber("২৮৬")).toBe(286);
  expect(parseNumber("12")).toBe(12);
  expect(Number.isNaN(parseNumber("সূরা"))).toBe(true);
});

test("a bookmark toggles on and off", () => {
  const on = toggleMark([], { surah: 1, ayah: 3 });
  expect(isMarked(on, { surah: 1, ayah: 3 })).toBe(true);
  expect(toggleMark(on, { surah: 1, ayah: 3 })).toEqual([]);
});

test("Arabic search ignores vowel marks", () => {
  expect(search("الحمد", "ar")).toEqual([{ surah: 1, ayah: 1, text: CONTENT[1]!.ayahs[0]!.ar }]);
});

test("Fatiha carries the publisher's translation under their ayah numbers", () => {
  const ayahs = CONTENT[1]!.ayahs;
  expect(ayahs[0]!.bn).toBe("যাবতীয় প্রশংসা আল্লাহর জন্য, যিনি জগত সমূহের প্রতিপালক।");
  expect(ayahs[6]!.bn).toBe("তাদের পথ নয়, যারা অভিশপ্ত ও পথভ্রষ্ট হয়েছে। (আমীন! -তুমি কবুল কর!)");
  expect(search("সরল পথ", "bn").map((h) => h.ayah)).toEqual([5]);
});

test("surah names are the publisher's, with সূরা in front and the meaning in brackets after", () => {
  expect(surah(1)?.bn).toBe("সূরা ফাতিহা");
  expect(surah(2)?.bn).toBe("সূরা বাক্বারাহ");
  expect(surah(114)?.bn).toBe("সূরা নাস");
  expect(SURAHS.every((s) => s.bn.startsWith("সূরা ") && s.bn === s.bn.trim())).toBe(true);
  expect(surahTitle(surah(1)!)).toBe("সূরা ফাতিহা (মুখবন্ধ)");
  expect(surahTitle(surah(10)!)).toBe("সূরা ইউনুস (নবী ইউনুস (আঃ))");
  expect(surahTitle(surah(32)!)).toBe("সূরা সাজদাহ");
});

test("text starts at Bangla 23 and Arabic 24", () => {
  expect(DEFAULT_SIZE).toEqual({ ar: 24, bn: 23 });
  expect(clampSize("bn", 23)).toBe(23);
  expect(clampSize("ar", 24)).toBe(24);
  expect(clampSize("bn", 99)).toBe(SIZE.bn.max);
});

test("every surah has its calligraphy", () => {
  expect(SURAHS.every((s) => SURAH_ART[s.id] !== undefined)).toBe(true);
});

test("Fatiha's tafsir opens at each ayah and keeps its 66 footnotes in order", () => {
  const doc = TAFSIR[1]!;
  expect(doc.notes.length).toBe(66);
  const marks = doc.blocks.flatMap((b) => b.s.flatMap((s) => (s.n === undefined ? [] : [s.n])));
  expect(marks).toEqual(Array.from({ length: 66 }, (_, i) => i + 1));
  const starts = [0, 1, 2, 3, 4, 5, 6, 7].map((a) => tafsirStart(doc, a));
  expect(starts.every((at, i) => at > 0 && (i === 0 || at > starts[i - 1]!))).toBe(true);
  expect(plainText(doc.blocks[tafsirStart(doc, 3)]!.s).startsWith("(৩)")).toBe(true);
  expect(tafsirStart(doc, 99)).toBe(0);
});

test("a tafsir search finds the paragraph and shows the words around the find", () => {
  const hits = search("মুখবন্ধ বা ভূমিকার সূরা", "tafsir");
  expect(hits.length).toBe(1);
  expect(hits[0]!.block).toBe(6);
  expect(hits[0]!.text).toContain("মুখবন্ধ বা ভূমিকার সূরা");
  expect(excerpt("ক খ গ", 2, 1)).toBe("ক খ গ");
});
