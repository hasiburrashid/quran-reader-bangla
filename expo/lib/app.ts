/** The app's name as the publisher gave it. */
export const APP_NAME = "তরজমাতুল কুরআন";

/** The pages opened from the side panel and the menu; their text is the publisher's to supply. */
export const INFO_PAGES = {
  intro: "লেখকের ভূমিকা",
  donate: "দান করুন",
  rating: "রেটিং ও রিভিউ",
  privacy: "প্রাইভেসি পলিসি",
  books: "বই পেতে",
  contact: "যোগাযোগ",
  apps: "অন্যান্য অ্যাপস",
  policy: "আমাদের গৃহীত নীতি",
} as const;

export type InfoSlug = keyof typeof INFO_PAGES;
