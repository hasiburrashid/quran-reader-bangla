import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BnText } from "@/components/app/BnText";
import { TopBar } from "@/components/app/TopBar";
import { INFO_PAGES, type InfoSlug } from "@/lib/app";

export default function InfoScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const title = slug && slug in INFO_PAGES ? INFO_PAGES[slug as InfoSlug] : "পাওয়া যায়নি";

  return (
    <View className="flex-1 bg-background">
      <TopBar title={title} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 20 }}>
        <BnText size={17} className="pt-group text-center text-muted-foreground">
          এই পাতার লেখা এখনো যোগ করা হয়নি।
        </BnText>
      </ScrollView>
    </View>
  );
}
