import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";

import { bn } from "@/lib/bn";
import { useThemeColors } from "@/lib/theme";

import { BnText } from "./BnText";

// An eight-point star (two squares, one turned 45°): the mark around a number in the mushaf.
const POINTS = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 === 0 ? 46 : 46 * 0.7654;
  const a = (Math.PI / 8) * i - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");

export function StarBadge({ value, size = 48 }: { value: number; size?: number }) {
  const c = useThemeColors();
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute" }}>
        <Polygon points={POINTS} fill="none" stroke={c.star} strokeWidth={4} strokeLinejoin="round" />
      </Svg>
      <BnText size={value > 99 ? 12 : 14}>{bn(value)}</BnText>
    </View>
  );
}
