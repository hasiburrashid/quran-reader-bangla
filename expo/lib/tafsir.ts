// The publisher's tafsir, made from their Word files by scripts/tafsir-from-docx.py and never edited by hand.
import fatiha from "./tafsir/1.json";
import intro from "./tafsir/intro.json";

/** A run of text (bold, italic or Arabic), or the mark of footnote `n`. */
export interface Span {
  t?: string;
  b?: number;
  i?: number;
  ar?: number;
  n?: number;
}

export interface Block {
  s: Span[];
  /** "ar": a paragraph of Arabic only; "h": a heading. */
  k?: string;
  /** "c" centered, "r" right; justified otherwise. */
  a?: string;
  /** The ayah whose tafsir begins here; 0 is what is recited before ayah 1. */
  y?: number;
}

export interface TafsirDoc {
  blocks: Block[];
  /** The footnotes in the order they are met; the first carries the number `firstNote`. */
  notes: Span[][];
  firstNote: number;
}

export const TAFSIR: Partial<Record<number, TafsirDoc>> = { 1: fatiha };

/** The author's foreword, which stands before the first surah in the book. */
export const INTRO: TafsirDoc = intro;

export function plainText(spans: readonly Span[]): string {
  return spans.map((s) => s.t ?? "").join("");
}

/** The paragraph an ayah's tafsir begins at; the top when the ayah has none of its own. */
export function tafsirStart(doc: TafsirDoc, ayah: number): number {
  const at = doc.blocks.findIndex((b) => b.y === ayah);
  return at < 0 ? 0 : at;
}
