// The text the app reads from. Arabic is the Quran's own text; `bn` (translation) and `tafsir` are the publisher's
// and are left empty until they supply them. Nothing here is ever written on their behalf.

export interface Ayah {
  ar: string;
  /** The publisher's Bangla translation, in their own spelling. */
  bn?: string;
}

export interface SurahContent {
  /** The publisher's Bangla meaning of the surah's name. */
  meaning?: string;
  /** The Bismillah shown above the surah; it carries no ayah number in the publisher's numbering. */
  opening?: string;
  ayahs: Ayah[];
  /** The publisher's tafsir for the surah, one entry per paragraph. */
  tafsir?: string[];
}

export const CONTENT: Partial<Record<number, SurahContent>> = {
  1: {
    meaning: "মুখবন্ধ",
    opening: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    ayahs: [
      { ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", bn: "যাবতীয় প্রশংসা আল্লাহর জন্য, যিনি জগত সমূহের প্রতিপালক।" },
      { ar: "الرَّحْمَٰنِ الرَّحِيمِ", bn: "যিনি পরম করুণাময় ও অসীম দয়ালু।" },
      { ar: "مَالِكِ يَوْمِ الدِّينِ", bn: "যিনি বিচার দিবসের মালিক।" },
      { ar: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", bn: "আমরা কেবলমাত্র তোমারই ইবাদত করি এবং কেবলমাত্র তোমারই সাহায্য প্রার্থনা করি।" },
      { ar: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", bn: "তুমি আমাদেরকে সরল পথ প্রদর্শন কর!" },
      { ar: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ", bn: "এমন লোকদের পথ, যাদেরকে তুমি পুরস্কৃত করেছ।" },
      { ar: "غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", bn: "তাদের পথ নয়, যারা অভিশপ্ত ও পথভ্রষ্ট হয়েছে। (আমীন! -তুমি কবুল কর!)" },
    ],
  },
};
