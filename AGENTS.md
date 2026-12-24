# Project rules

- The app is an Expo phone app under `expo/`; there is no web app or backend. Why: the user chose a store app, Google Play first.
- All Bangla text renders through `expo/components/app/BnText.tsx`; horizontal margin and padding go on a wrapping View, never on the text. Why: the publisher's font overhangs its box and is clipped otherwise.
- Arabic text renders in the system font, right-aligned, with line height twice the font size. Why: no Arabic font has been supplied.
- Quran text, translation and tafsir live in `expo/lib/content.ts`; surah, para and page data in `expo/lib/quran.ts`. Why: one place to paste the publisher's text.
- Reader state (appearance, text sizes, bookmarks, last read) lives on the phone in `expo/lib/store.ts` via AsyncStorage. Why: no accounts or server.
- Animated views take colors through `style`, not `className`. Why: classes on `Animated.View` do not apply.
- Pure logic under `expo/lib/` is tested with `bun test` from `expo/`.
