import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BN_FONT, BnText } from "@/components/app/BnText";
import { TopBar } from "@/components/app/TopBar";
import { bn } from "@/lib/bn";
import { surah } from "@/lib/quran";
import { hasText, type Hit, search, type SearchIn } from "@/lib/search";
import { useThemeColors } from "@/lib/theme";

const PLACES: { value: SearchIn; label: string }[] = [
  { value: "bn", label: "অনুবাদ" },
  { value: "tafsir", label: "তাফসীর" },
  { value: "ar", label: "আরবী আয়াতে" },
];

const MISSING: Record<SearchIn, string> = {
  bn: "অনুবাদ এখনো যোগ করা হয়নি, তাই এতে সার্চ করা যাচ্ছে না।",
  tafsir: "তাফসীর এখনো যোগ করা হয়নি, তাই এতে সার্চ করা যাচ্ছে না।",
  ar: "আরবী লেখা এখনো যোগ করা হয়নি।",
};

export default function SearchScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [where, setWhere] = useState<SearchIn>("bn");
  const [result, setResult] = useState<{ hits: Hit[]; query: string; where: SearchIn } | null>(null);

  const run = () => {
    const q = query.trim();
    if (q) setResult({ hits: search(q, where), query: q, where });
  };
  const open = (hit: Hit) =>
    hit.ayah === 0
      ? router.push({ pathname: "/tafsir/[id]", params: { id: String(hit.surah) } })
      : router.push({ pathname: "/read/[kind]/[id]", params: { kind: "surah", id: String(hit.surah), ayah: String(hit.ayah) } });

  const available = hasText(where);
  const controls = (
    <View className="bg-card p-inset">
      <TextInput
        accessibilityLabel="সার্চ করুন"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={run}
        returnKeyType="search"
        placeholder="সার্চ করুন"
        placeholderTextColor={c.mutedForeground}
        style={{
          fontFamily: BN_FONT,
          fontSize: 18,
          color: c.foreground,
          minHeight: 48,
          paddingHorizontal: 12,
          borderBottomWidth: 2,
          borderBottomColor: c.primary,
        }}
      />
      <View accessibilityRole="radiogroup" className="mt-item flex-row flex-wrap gap-stack">
        {PLACES.map((p) => {
          const selected = p.value === where;
          return (
            <Pressable
              key={p.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                setWhere(p.value);
                setResult(null);
              }}
              className="min-h-[44px] flex-row items-center gap-stack pr-item active:opacity-60"
            >
              <View
                className={selected ? "border-primary" : "border-muted-foreground"}
                style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" }}
              >
                {selected ? <View className="bg-primary" style={{ width: 12, height: 12, borderRadius: 6 }} /> : null}
              </View>
              <BnText size={16}>{p.label}</BnText>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={run}
        className="mt-item min-h-[48px] items-center justify-center rounded-control bg-primary active:opacity-80"
      >
        <BnText size={17} className="text-primary-foreground">
          সার্চ করুন
        </BnText>
      </Pressable>
    </View>
  );

  const note = !available
    ? MISSING[where]
    : result && result.hits.length === 0
      ? `“${result.query}” কোথাও পাওয়া যায়নি।`
      : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <TopBar title="সার্চ" />
        <FlatList
          data={result?.hits ?? []}
          keyExtractor={(h, i) => `${h.surah}:${h.ayah}:${i}`}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View className="mb-stack">
              {controls}
              {note ? (
                <View className="px-margin pt-group">
                  <BnText size={16} className="text-center text-muted-foreground">
                    {note}
                  </BnText>
                </View>
              ) : null}
            </View>
          }
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => open(item)}
              className="mx-stack mb-stack rounded-card bg-card px-inset py-item active:bg-secondary"
            >
              <BnText size={14} className="text-primary">
                {surah(item.surah)?.bn}
                {item.ayah ? `, আয়াত ${bn(item.ayah)}` : ", তাফসীর"}
              </BnText>
              {result?.where === "ar" ? (
                <Text className="text-foreground" style={{ fontSize: 24, lineHeight: 48, writingDirection: "rtl", textAlign: "right" }}>
                  {item.text}
                </Text>
              ) : (
                <BnText size={17}>{item.text}</BnText>
              )}
            </Pressable>
          )}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
