import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BnText } from "@/components/app/BnText";
import { Icon } from "@/components/app/Icon";
import { StarBadge } from "@/components/app/StarBadge";
import { BarButton, TopBar } from "@/components/app/TopBar";
import { bn, parseNumber } from "@/lib/bn";
import { isMarked } from "@/lib/bookmarks";
import { CONTENT } from "@/lib/content";
import { PAGE_COUNT, PARA_STARTS, surah } from "@/lib/quran";
import { setLast, toggleBookmark, useAppState } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function ReadScreen() {
  const { kind, id, ayah } = useLocalSearchParams<{ kind: string; id: string; ayah?: string }>();
  const number = parseNumber(id ?? "");
  if (kind === "para" && number >= 1 && number <= 30) return <ParaScreen para={number} />;
  if (kind === "page" && number >= 1 && number <= PAGE_COUNT) return <PageScreen page={number} />;
  const found = kind === "surah" ? surah(number) : undefined;
  if (found) return <SurahScreen id={found.id} target={parseNumber(ayah ?? "")} />;
  return (
    <View className="flex-1 bg-background">
      <TopBar title="পাওয়া যায়নি" />
      <Note text="এই ঠিকানায় কিছু নেই।" />
    </View>
  );
}

function Note({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <View className="items-center gap-inset px-margin pt-pause">
      <BnText size={17} className="text-center text-muted-foreground">
        {text}
      </BnText>
      {children}
    </View>
  );
}

function SurahScreen({ id, target }: { id: number; target: number }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { bookmarks, arSize, bnSize } = useAppState();
  const info = surah(id);
  const content = CONTENT[id];
  const start = Number.isNaN(target) ? 1 : target;

  useEffect(() => {
    setLast({ surah: { surah: id, ayah: start } });
  }, [id, start]);

  const hasTranslation = content?.ayahs.some((a) => a.bn) ?? false;

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title={info?.bn ?? ""}
        actions={
          <BarButton icon="tafsir" label="তাফসীর" onPress={() => router.push({ pathname: "/tafsir/[id]", params: { id: String(id) } })} />
        }
      />
      {content ? (
        <FlatList
          data={content.ayahs}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}
          ListHeaderComponent={
            <View className="mx-inset mb-stack">
              {content.meaning ? (
                <BnText size={15} className="text-center text-muted-foreground">
                  {content.meaning}
                </BnText>
              ) : null}
              {content.opening ? (
                <Text
                  className="text-foreground"
                  style={{ fontSize: arSize, lineHeight: Math.round(arSize * 2), writingDirection: "rtl", textAlign: "center" }}
                >
                  {content.opening}
                </Text>
              ) : null}
              {hasTranslation ? null : (
                <BnText size={14} className="text-muted-foreground">
                  এই সূরার অনুবাদ এখনো যোগ করা হয়নি।
                </BnText>
              )}
            </View>
          }
          renderItem={({ item, index }) => {
            const number = index + 1;
            const marked = isMarked(bookmarks, { surah: id, ayah: number });
            return (
              <Pressable
                accessibilityLabel={`আয়াত ${bn(number)}`}
                onPress={() => setLast({ surah: { surah: id, ayah: number } })}
                className={cn("mx-stack mb-stack rounded-card px-inset py-item", number === target ? "bg-secondary" : "bg-card")}
              >
                <View className="flex-row items-center justify-between">
                  <StarBadge value={number} size={40} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={marked ? "বুকমার্ক মুছুন" : "বুকমার্ক করুন"}
                    accessibilityState={{ selected: marked }}
                    onPress={() => toggleBookmark({ surah: id, ayah: number })}
                    className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
                  >
                    <Icon name={marked ? "bookmarkOn" : "bookmark"} color={marked ? c.primary : c.mutedForeground} />
                  </Pressable>
                </View>
                <Text
                  className="text-foreground"
                  style={{ fontSize: arSize, lineHeight: Math.round(arSize * 2), writingDirection: "rtl", textAlign: "right" }}
                >
                  {item.ar}
                </Text>
                {item.bn ? (
                  <BnText size={bnSize} className="mt-stack">
                    {item.bn}
                  </BnText>
                ) : null}
              </Pressable>
            );
          }}
        />
      ) : (
        <Note text="এই সূরার লেখা এখনো যোগ করা হয়নি।" />
      )}
    </View>
  );
}

function OpenButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[48px] justify-center rounded-control bg-primary px-margin active:opacity-80">
      <BnText size={17} className="text-primary-foreground">
        {label}
      </BnText>
    </Pressable>
  );
}

function ParaScreen({ para }: { para: number }) {
  const router = useRouter();
  const [startSurah, startAyah] = PARA_STARTS[para - 1] ?? [1, 1];
  const info = surah(startSurah);

  useEffect(() => {
    setLast({ para });
  }, [para]);

  return (
    <View className="flex-1 bg-background">
      <TopBar title={`পারা ${bn(para)}`} />
      <Note text={`এই পারা শুরু হয়েছে ${info?.bn ?? ""} সূরার ${bn(startAyah)} নং আয়াত থেকে। পারা ধরে পড়ার লেখা এখনো যোগ করা হয়নি।`}>
        <OpenButton
          label={`${info?.bn ?? ""} খুলুন`}
          onPress={() => router.push({ pathname: "/read/[kind]/[id]", params: { kind: "surah", id: String(startSurah), ayah: String(startAyah) } })}
        />
      </Note>
    </View>
  );
}

function PageScreen({ page }: { page: number }) {
  useEffect(() => {
    setLast({ page });
  }, [page]);

  return (
    <View className="flex-1 bg-background">
      <TopBar title={`পৃষ্ঠা ${bn(page)}`} />
      <Note text="পৃষ্ঠা ধরে পড়ার লেখা এখনো যোগ করা হয়নি।" />
    </View>
  );
}
