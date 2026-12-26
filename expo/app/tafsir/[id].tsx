import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { BnText } from "@/components/app/BnText";
import { TafsirBody } from "@/components/app/TafsirBody";
import { TopBar } from "@/components/app/TopBar";
import { parseNumber } from "@/lib/bn";
import { surah } from "@/lib/quran";
import { TAFSIR, tafsirStart } from "@/lib/tafsir";

export default function TafsirScreen() {
  const { id, ayah, block } = useLocalSearchParams<{ id: string; ayah?: string; block?: string }>();
  const info = surah(parseNumber(id ?? ""));
  const doc = info ? TAFSIR[info.id] : undefined;
  const atBlock = parseNumber(block ?? "");
  const atAyah = parseNumber(ayah ?? "");
  const start = !doc ? 0 : !Number.isNaN(atBlock) ? Math.min(atBlock, doc.blocks.length - 1) : Number.isNaN(atAyah) ? 0 : tafsirStart(doc, atAyah);

  return (
    <View className="flex-1 bg-background">
      <TopBar title={info ? `তাফসীর : ${info.bn}` : "তাফসীর"} />
      {doc ? (
        <TafsirBody doc={doc} start={start} />
      ) : (
        <View className="px-margin pt-pause">
          <BnText size={17} className="text-center text-muted-foreground">
            এই সূরার তাফসীর এখনো যোগ করা হয়নি।
          </BnText>
        </View>
      )}
    </View>
  );
}
