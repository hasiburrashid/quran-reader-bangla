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
  /** The publisher's line under the name: where the surah came down and its place among the surahs. */
  note?: string;
  /** The publisher's counts for the surah. */
  ruku?: number;
  words?: number;
  letters?: number;
  /** What is recited above the surah; it carries no ayah number in the publisher's numbering. */
  opening?: string;
  /** The publisher's translation of the opening. */
  openingBn?: string;
  ayahs: Ayah[];
  /** The publisher's tafsir for the surah, one entry per paragraph. */
  tafsir?: string[];
}

export const CONTENT: Partial<Record<number, SurahContent>> = {
  1: {
    meaning: "মুখবন্ধ",
    note: "মক্কায় অবতীর্ণ প্রথম পূর্ণাঙ্গ সূরা",
    ruku: 1,
    words: 25,
    letters: 113,
    opening: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    openingBn: "আমি বিতাড়িত শয়তান হ’তে আল্লাহ্\u200cর আশ্রয় প্রার্থনা করছি। পরম করুণাময় অসীম দয়ালু আল্লাহ্\u200cর নামে (শুরু করছি)।",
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
