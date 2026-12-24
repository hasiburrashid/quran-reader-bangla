import { bn } from "./bn";

/** The line of counts under a surah's name, with only the counts the publisher has supplied. */
export function surahStats(counts: { surah: number; ruku?: number; ayahs: number; words?: number; letters?: number }): string {
  const parts: [string, number | undefined][] = [
    ["সূরা", counts.surah],
    ["রুকূ", counts.ruku],
    ["আয়াত", counts.ayahs],
    ["শব্দ", counts.words],
    ["বর্ণ", counts.letters],
  ];
  return parts.flatMap(([label, value]) => (value === undefined ? [] : [`${label} ${bn(value)}`])).join(", ");
}

/** An ayah as copied or shared: the Arabic, the translation when there is one, then where it is from. */
export function ayahText(surahName: string, number: number, ayah: { ar: string; bn?: string }): string {
  return [ayah.ar, ayah.bn, `(${surahName}, আয়াত ${bn(number)})`].filter(Boolean).join("\n\n");
}
