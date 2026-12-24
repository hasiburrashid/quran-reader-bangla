export interface Mark {
  surah: number;
  ayah: number;
}

export function isMarked(list: readonly Mark[], mark: Mark): boolean {
  return list.some((m) => m.surah === mark.surah && m.ayah === mark.ayah);
}

/** Adds the ayah when it is not bookmarked, removes it when it is; kept in mushaf order. */
export function toggleMark(list: readonly Mark[], mark: Mark): Mark[] {
  if (isMarked(list, mark)) return list.filter((m) => !(m.surah === mark.surah && m.ayah === mark.ayah));
  return [...list, mark].sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
}
