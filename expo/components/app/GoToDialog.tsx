import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";

import { bn, parseNumber } from "@/lib/bn";
import { SURAHS } from "@/lib/quran";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { BN_FONT, BnText } from "./BnText";

const ROW = "min-h-[44px] flex-row items-center px-stack";

/** Jump to a surah and ayah, or to that ayah's tafsir: the surahs on the left, the chosen surah's ayahs on the right. */
export function GoToDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = useThemeColors();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [ayahText, setAyahText] = useState("");
  const [picked, setPicked] = useState(1);

  const list = useMemo(() => {
    const q = query.trim();
    if (!q) return SURAHS;
    const n = parseNumber(q);
    return SURAHS.filter((s) => s.bn.includes(q) || s.ar.includes(q) || (!Number.isNaN(n) && String(s.id).startsWith(String(n))));
  }, [query]);

  const chosen = list.find((s) => s.id === picked) ?? list[0];
  const ayahs = useMemo(() => Array.from({ length: chosen?.ayahs ?? 0 }, (_, i) => i + 1), [chosen]);
  const typed = parseNumber(ayahText);
  const ayah = Number.isNaN(typed) ? 1 : typed;
  const tooFar = chosen !== undefined && (ayah < 1 || ayah > chosen.ayahs);

  const close = () => {
    setQuery("");
    setAyahText("");
    onClose();
  };
  const go = (to: "surah" | "tafsir") => {
    if (!chosen || tooFar) return;
    close();
    if (to === "tafsir") {
      router.push({ pathname: "/tafsir/[id]", params: Number.isNaN(typed) ? { id: String(chosen.id) } : { id: String(chosen.id), ayah: String(ayah) } });
    } else router.push({ pathname: "/read/[kind]/[id]", params: { kind: "surah", id: String(chosen.id), ayah: String(ayah) } });
  };

  const field = {
    fontFamily: BN_FONT,
    fontSize: 18,
    color: c.foreground,
    minHeight: 48,
    paddingHorizontal: 8,
    borderBottomWidth: 2,
    borderBottomColor: c.primary,
  } as const;

  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View className="flex-1 items-center justify-center p-margin">
          <Pressable accessibilityLabel="বন্ধ করুন" onPress={close} style={[StyleSheet.absoluteFill, { backgroundColor: "black", opacity: 0.5 }]} />
          <View className="w-full max-w-[420px] rounded-control bg-card p-inset">
            <View className="flex-row gap-inset">
              <TextInput
                accessibilityLabel="সূরা"
                value={query}
                onChangeText={setQuery}
                placeholder="সূরা"
                placeholderTextColor={c.mutedForeground}
                style={[field, { flex: 1, minWidth: 0 }]}
              />
              <TextInput
                accessibilityLabel="আয়াত"
                value={ayahText}
                onChangeText={setAyahText}
                placeholder="আয়াত"
                placeholderTextColor={c.mutedForeground}
                keyboardType="number-pad"
                style={[field, { width: 84 }]}
              />
            </View>
            {tooFar && chosen ? (
              <BnText size={14} className="mt-stack text-destructive">
                {chosen.bn}: আয়াত {bn(chosen.ayahs)}টি
              </BnText>
            ) : null}
            <View className="mt-item flex-row gap-inset" style={{ height: 264 }}>
              <FlatList
                data={list}
                keyExtractor={(s) => String(s.id)}
                keyboardShouldPersistTaps="handled"
                style={{ flex: 1 }}
                ListEmptyComponent={
                  <View className="p-inset">
                    <BnText size={15} className="text-center text-muted-foreground">
                      এই নামে কোনো সূরা নেই
                    </BnText>
                  </View>
                }
                renderItem={({ item }) => {
                  const selected = item.id === chosen?.id;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setPicked(item.id);
                        setAyahText("");
                      }}
                      className={cn(ROW, selected ? "bg-secondary" : "active:bg-secondary")}
                    >
                      <BnText size={17} className="flex-1">
                        {bn(item.id)}. {item.bn}
                      </BnText>
                    </Pressable>
                  );
                }}
              />
              <FlatList
                key={chosen?.id ?? 0}
                data={ayahs}
                keyExtractor={String}
                keyboardShouldPersistTaps="handled"
                style={{ width: 84, flexGrow: 0 }}
                renderItem={({ item }) => {
                  const selected = item === ayah;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`আয়াত ${bn(item)}`}
                      accessibilityState={{ selected }}
                      onPress={() => setAyahText(bn(item))}
                      className={cn(ROW, "justify-center", selected ? "bg-secondary" : "active:bg-secondary")}
                    >
                      <BnText size={17}>{bn(item)}</BnText>
                    </Pressable>
                  );
                }}
              />
            </View>
            <View className="mt-item flex-row justify-between">
              <Pressable accessibilityRole="button" onPress={() => go("tafsir")} className="min-h-[48px] justify-center px-item active:opacity-60">
                <BnText size={17} className="text-primary">
                  তাফসীরে যান
                </BnText>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => go("surah")} className="min-h-[48px] justify-center px-item active:opacity-60">
                <BnText size={17} className="text-primary">
                  সূরাতে যান
                </BnText>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
