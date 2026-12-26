import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { BnText } from "@/components/app/BnText";
import { TafsirBody } from "@/components/app/TafsirBody";
import { TopBar } from "@/components/app/TopBar";
import { INFO_PAGES, type InfoSlug } from "@/lib/app";
import { INTRO } from "@/lib/tafsir";

export default function InfoScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const title = slug && slug in INFO_PAGES ? INFO_PAGES[slug as InfoSlug] : "পাওয়া যায়নি";

  return (
    <View className="flex-1 bg-background">
      <TopBar title={title} />
      {slug === "intro" ? (
        <TafsirBody doc={INTRO} />
      ) : (
        <View className="px-margin pt-pause">
          <BnText size={17} className="text-center text-muted-foreground">
            এই পাতার লেখা এখনো যোগ করা হয়নি।
          </BnText>
        </View>
      )}
    </View>
  );
}
