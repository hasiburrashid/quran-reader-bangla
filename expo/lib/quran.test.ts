import { expect, test } from "bun:test";

import { bn, parseNumber } from "./bn";
import { isMarked, toggleMark } from "./bookmarks";
import { CONTENT } from "./content";
import { PARA_STARTS, SURAHS, surah } from "./quran";
import { search } from "./search";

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

test("surah names carry সূরা in front, with no আল- and no hyphen", () => {
  expect(surah(1)?.bn).toBe("সূরা ফাতিহা");
  expect(SURAHS.every((s) => s.bn.startsWith("সূরা ") && !s.bn.includes("-") && !s.bn.startsWith("সূরা আল "))).toBe(true);
});
