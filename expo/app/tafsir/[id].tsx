import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BnText } from "@/components/app/BnText";
import { TopBar } from "@/components/app/TopBar";
import { parseNumber } from "@/lib/bn";
import { CONTENT } from "@/lib/content";
import { surah } from "@/lib/quran";
import { useAppState } from "@/lib/store";

export default function TafsirScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { bnSize } = useAppState();
  const info = surah(parseNumber(id ?? ""));
  const paragraphs = info ? (CONTENT[info.id]?.tafsir ?? []) : [];

  return (
    <View className="flex-1 bg-background">
      <TopBar title={info ? `তাফসীর: ${info.bn}` : "তাফসীর"} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 20, gap: 12 }}>
        {paragraphs.length > 0 ? (
          paragraphs.map((text, i) => (
            <BnText key={i} size={bnSize}>
              {text}
            </BnText>
          ))
        ) : (
          <BnText size={17} className="pt-group text-center text-muted-foreground">
            এই সূরার তাফসীর এখনো যোগ করা হয়নি।
          </BnText>
        )}
      </ScrollView>
    </View>
  );
}
