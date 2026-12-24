const BN = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** A number written in Bangla digits. */
export function bn(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN[Number(d)] ?? d);
}

/** Bangla or Latin digits typed by the reader, as a whole number; NaN when there are none. */
export function parseNumber(text: string): number {
  const latin = text.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/[^0-9]/g, "");
  return latin ? Number.parseInt(latin, 10) : Number.NaN;
}
