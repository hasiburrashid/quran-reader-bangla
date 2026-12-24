import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#eeeeee",
    foreground: "#1c1c1c",
    card: "#ffffff",
    cardForeground: "#1c1c1c",
    primary: "#00695c",
    primaryForeground: "#ffffff",
    secondary: "#e3efed",
    secondaryForeground: "#1c1c1c",
    muted: "#e4e4e4",
    mutedForeground: "#616161",
    destructive: "#c62828",
    destructiveForeground: "#ffffff",
    border: "#dcdcdc",
    input: "#f1f1f1",
    header: "#00695c",
    headerForeground: "#ffffff",
    headerMuted: "#a8d4ce",
    star: "#8ccfc9",
  },
  dark: {
    background: "#0f1413",
    foreground: "#ecefee",
    card: "#1a2120",
    cardForeground: "#ecefee",
    primary: "#5cc4b7",
    primaryForeground: "#05211d",
    secondary: "#20302d",
    secondaryForeground: "#ecefee",
    muted: "#252d2c",
    mutedForeground: "#9ba6a4",
    destructive: "#ff6b60",
    destructiveForeground: "#1a0000",
    border: "#2c3635",
    input: "#222a29",
    header: "#0b3a35",
    headerForeground: "#ffffff",
    headerMuted: "#8fbbb5",
    star: "#3e7f78",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
