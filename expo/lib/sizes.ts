/** Text sizes the reader starts with and may choose between, as the publisher set them. */
export const DEFAULT_SIZE = { ar: 24, bn: 23 } as const;
export const SIZE = { ar: { min: 20, max: 44 }, bn: { min: 15, max: 33 } } as const;

export function clampSize(kind: "ar" | "bn", size: number): number {
  return Math.min(SIZE[kind].max, Math.max(SIZE[kind].min, size));
}
