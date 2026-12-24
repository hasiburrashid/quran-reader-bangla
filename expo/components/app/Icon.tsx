import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";

// Each icon as [iPhone symbol, Android and web symbol].
const ICONS = {
  menu: ["line.3.horizontal", "menu"],
  goto: ["list.bullet.indent", "low_priority"],
  search: ["magnifyingglass", "search"],
  more: ["ellipsis", "more_vert"],
  back: ["arrow.left", "arrow_back"],
  close: ["xmark", "close"],
  quran: ["book", "menu_book"],
  bookmark: ["bookmark", "bookmark"],
  bookmarkOn: ["bookmark.fill", "bookmark"],
  lastRead: ["mappin", "location_on"],
  para: ["square.stack", "layers"],
  page: ["doc.text", "description"],
  settings: ["gearshape", "settings"],
  author: ["person", "person"],
  donate: ["heart", "favorite"],
  rating: ["star", "star"],
  privacy: ["shield", "shield"],
  books: ["cart", "shopping_cart"],
  contact: ["envelope", "mail"],
  apps: ["square.grid.2x2", "grid_view"],
  policy: ["info.circle", "info"],
  tafsir: ["text.book.closed", "auto_stories"],
  remove: ["trash", "delete"],
  minus: ["minus", "remove"],
  plus: ["plus", "add"],
  check: ["checkmark", "check"],
  play: ["play", "play_arrow"],
  pin: ["pin", "push_pin"],
  copy: ["doc.on.doc", "content_copy"],
  share: ["square.and.arrow.up", "share"],
  photo: ["photo", "image"],
} as const satisfies Record<string, readonly [SFSymbol, AndroidSymbol]>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: ColorValue }) {
  const [sf, android] = ICONS[name];
  return <SymbolView {...symbolProps(sf, { android })} size={size} tintColor={color} />;
}
