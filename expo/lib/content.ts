// The text the app reads from. Arabic is the Quran's own text; `bn` (translation) and `tafsir` are the publisher's
// and are left empty until they supply them. Nothing here is ever written on their behalf.

export interface Ayah {
  ar: string;
  /** The publisher's Bangla translation, in their own spelling. */
  bn?: string;
}

export interface SurahContent {
  ayahs: Ayah[];
  /** The publisher's tafsir for the surah, one entry per paragraph. */
  tafsir?: string[];
}

export const CONTENT: Partial<Record<number, SurahContent>> = {
  1: {
    ayahs: [
      { ar: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
      { ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" },
      { ar: "الرَّحْمَٰنِ الرَّحِيمِ" },
      { ar: "مَالِكِ يَوْمِ الدِّينِ" },
      { ar: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ" },
      { ar: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ" },
      { ar: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ" },
    ],
  },
};
