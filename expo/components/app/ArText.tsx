import { Text, type TextProps } from "react-native";

import { type ArFont, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

/** The two Arabic faces the publisher supplied; the reader picks one in settings. */
export const AR_FONTS: Record<ArFont, string> = { indopak: "IndopakNaskh", uthmani: "TraditionalArabic" };

interface ArTextProps extends TextProps {
  size?: number;
  align?: "right" | "center";
}

/** All Arabic text in the app: the reader's chosen face, right to left, with room for the marks above and below. */
export function ArText({ size = 28, align = "right", className, style, ...props }: ArTextProps) {
  const { arFont } = useAppState();
  return (
    <Text
      className={cn("text-foreground", className)}
      style={[
        { fontFamily: AR_FONTS[arFont], fontSize: size, lineHeight: Math.round(size * 2), writingDirection: "rtl", textAlign: align },
        style,
      ]}
      {...props}
    />
  );
}
