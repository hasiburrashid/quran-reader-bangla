import { CONTENT } from "./content";
import { plainText, TAFSIR } from "./tafsir";

export type SearchIn = "bn" | "tafsir" | "ar";
export interface Hit {
  surah: number;
  /** 0 for a tafsir paragraph. */
  ayah: number;
  /** The tafsir paragraph the words were found in. */
  block?: number;
  text: string;
}

/** Arabic without vowel marks and with the alif forms folded, so a plain typed word finds the written one. */
export function plainArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");
}

/** The words around a find, cut at spaces, so a long paragraph shows as a few lines. */
export function excerpt(text: string, at: number, length: number): string {
  let from = Math.max(0, at - 60);
  let to = Math.min(text.length, at + length + 120);
  if (from > 0) from = text.indexOf(" ", from) + 1 || from;
  if (to < text.length) to = text.lastIndexOf(" ", to) > at + length ? text.lastIndexOf(" ", to) : to;
  return `${from > 0 ? "… " : ""}${text.slice(from, to)}${to < text.length ? " …" : ""}`;
}

export function search(query: string, where: SearchIn): Hit[] {
  const q = (where === "ar" ? plainArabic(query) : query).trim().toLowerCase();
  if (!q) return [];
  const hits: Hit[] = [];
  if (where === "tafsir") {
    for (const [id, doc] of Object.entries(TAFSIR)) {
      doc?.blocks.forEach((b, block) => {
        const text = plainText(b.s);
        const at = text.toLowerCase().indexOf(q);
        if (at >= 0) hits.push({ surah: Number(id), ayah: 0, block, text: excerpt(text, at, q.length) });
      });
    }
    return hits;
  }
  for (const [id, content] of Object.entries(CONTENT)) {
    content?.ayahs.forEach((a, i) => {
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
  if (where === "tafsir") return Object.keys(TAFSIR).length > 0;
  return Object.values(CONTENT).some((c) => (where === "bn" ? c?.ayahs.some((a) => a.bn) : (c?.ayahs.length ?? 0) > 0));
}
