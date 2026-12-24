import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { useSyncExternalStore } from "react";

import { type Mark, toggleMark } from "./bookmarks";

const KEY = "quran-majid:v1";

export type Appearance = "system" | "light" | "dark";
export type ArFont = "indopak" | "uthmani";

export interface AppState {
  appearance: Appearance;
  arFont: ArFont;
  arSize: number;
  bnSize: number;
  bookmarks: Mark[];
  last: { surah?: Mark; para?: number; page?: number };
}

const defaults: AppState = { appearance: "system", arFont: "indopak", arSize: 28, bnSize: 17, bookmarks: [], last: {} };

let state: AppState = defaults;
const listeners = new Set<() => void>();

function emit() {
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;

function update(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  emit();
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

/** Reads what the reader saved last time; the screens draw with the defaults until it answers. */
export async function loadStore() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      state = { ...defaults, ...(JSON.parse(raw) as Partial<AppState>) };
      emit();
    }
  } catch {
    // Unreadable storage: keep the defaults.
  }
  if (state.appearance !== "system") colorScheme.set(state.appearance);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, read, read);
}

export function setAppearance(appearance: Appearance) {
  colorScheme.set(appearance);
  update({ appearance });
}

export function setArFont(arFont: ArFont) {
  update({ arFont });
}

export const SIZE = { ar: { min: 22, max: 44 }, bn: { min: 14, max: 26 } } as const;

export function setTextSize(kind: "ar" | "bn", size: number) {
  const clamped = Math.min(SIZE[kind].max, Math.max(SIZE[kind].min, size));
  update(kind === "ar" ? { arSize: clamped } : { bnSize: clamped });
}

export function toggleBookmark(mark: Mark) {
  update({ bookmarks: toggleMark(state.bookmarks, mark) });
}

export function setBookmarks(bookmarks: Mark[]) {
  update({ bookmarks });
}

export function setLast(patch: AppState["last"]) {
  update({ last: { ...state.last, ...patch } });
}
