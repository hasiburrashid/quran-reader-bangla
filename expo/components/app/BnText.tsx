import { Text, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

export const BN_FONT = "AtTahreek";
export const BN_FONT_BOLD = "AtTahreek-Bold";

/**
 * Room the At-Tahreek glyphs need outside their own box, as a share of the font size. Its vowel signs and the
 * headline (matra) reach left of where the letter starts, and its stacked marks rise above the line; a Text clips
 * whatever falls outside its box, which cut the matra at the left edge.
 */
const SIDE = 0.35;
const LINE = 1.65;

export function bnMetrics(size: number) {
  const side = Math.ceil(size * SIDE);
  return { fontSize: size, lineHeight: Math.round(size * LINE), paddingHorizontal: side, marginHorizontal: -side };
}

interface BnTextProps extends TextProps {
  size?: number;
  bold?: boolean;
}

/**
 * All Bangla text in the app: the publisher's At-Tahreek face, with the room its glyphs need so none is cut.
 * It owns its horizontal padding and margin, so set those on a wrapping View, never on the text itself.
 */
export function BnText({ size = 17, bold, className, style, ...props }: BnTextProps) {
  return (
    <Text
      className={cn("text-foreground", className)}
      style={[{ fontFamily: bold ? BN_FONT_BOLD : BN_FONT }, bnMetrics(size), style]}
      {...props}
    />
  );
}
