import { CONTENT } from "./content";

export type SearchIn = "bn" | "tafsir" | "ar";
export interface Hit {
  surah: number;
  /** 0 for a tafsir paragraph. */
  ayah: number;
  text: string;
}

/** Arabic without vowel marks and with the alif forms folded, so a plain typed word finds the written one. */
export function plainArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");
}

export function search(query: string, where: SearchIn): Hit[] {
  const q = (where === "ar" ? plainArabic(query) : query).trim().toLowerCase();
  if (!q) return [];
  const hits: Hit[] = [];
  for (const [id, content] of Object.entries(CONTENT)) {
    if (!content) continue;
    if (where === "tafsir") {
      for (const text of content.tafsir ?? []) if (text.toLowerCase().includes(q)) hits.push({ surah: Number(id), ayah: 0, text });
      continue;
    }
    content.ayahs.forEach((a, i) => {
      const text = where === "ar" ? a.ar : a.bn;
      if (!text) return;
      const hay = where === "ar" ? plainArabic(text) : text.toLowerCase();
      if (hay.includes(q)) hits.push({ surah: Number(id), ayah: i + 1, text });
    });
  }
  return hits;
}

/** Whether any text of that kind has been added yet. */
export function hasText(where: SearchIn): boolean {
  return Object.values(CONTENT).some((c) =>
    where === "tafsir" ? (c?.tafsir?.length ?? 0) > 0 : where === "bn" ? c?.ayahs.some((a) => a.bn) : (c?.ayahs.length ?? 0) > 0,
  );
}
