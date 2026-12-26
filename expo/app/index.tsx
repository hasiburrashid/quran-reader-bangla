import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Image, Pressable, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { BnText } from "@/components/app/BnText";
import { Drawer } from "@/components/app/Drawer";
import { GoToDialog } from "@/components/app/GoToDialog";
import { Icon, type IconName } from "@/components/app/Icon";
import { MoreMenu } from "@/components/app/MoreMenu";
import { StarBadge } from "@/components/app/StarBadge";
import { BarButton, TopBar } from "@/components/app/TopBar";
import { useToast } from "@/components/ui/Toast";
import { bn } from "@/lib/bn";
import type { Mark } from "@/lib/bookmarks";
import { PAGE_COUNT, PARA_STARTS, PLACE_LABEL, surah, SURAHS, type Surah } from "@/lib/quran";
import { setBookmarks, toggleBookmark, useAppState } from "@/lib/store";
import { ART_HEIGHT, SURAH_ART } from "@/lib/surahArt";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const MODULES: { title: string; icon: IconName }[] = [
  { title: "কুরআন", icon: "quran" },
  { title: "বুকমার্ক", icon: "bookmark" },
  { title: "সর্বশেষ পঠিত", icon: "lastRead" },
];

type Mode = "surah" | "para" | "page";
const BLOCKS: { mode: Mode; label: string; icon: IconName }[] = [
  { mode: "surah", label: "সূরা", icon: "quran" },
  { mode: "para", label: "পারা", icon: "para" },
  { mode: "page", label: "পৃষ্ঠা", icon: "page" },
];

const PARAS = PARA_STARTS.map(([s, a], i) => ({ id: i + 1, surah: s, ayah: a }));
const PAGES = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
const PAGE_COLUMNS = 4;

export default function HomeScreen() {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const [module, setModule] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [goTo, setGoTo] = useState(false);
  const [menu, setMenu] = useState(false);
  const router = useRouter();

  const pager = useAnimatedRef<Animated.ScrollView>();
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.value = e.contentOffset.x;
  });
  useAnimatedReaction(
    () => Math.min(MODULES.length - 1, Math.max(0, Math.round(x.value / width))),
    (now, before) => {
      if (now !== before) scheduleOnRN(setModule, now);
    },
    [width],
  );
  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value / MODULES.length }] }));
  const show = (index: number) => pager.current?.scrollTo({ x: index * width, animated: true });

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title={MODULES[module]?.title ?? ""}
        leading={<BarButton icon="menu" label="মেনু" onPress={() => setDrawer(true)} />}
        actions={
          <>
            <BarButton icon="goto" label="সূরা ও আয়াতে যান" onPress={() => setGoTo(true)} />
            <BarButton icon="search" label="সার্চ" onPress={() => router.push("/search")} />
            <BarButton icon="more" label="আরও" onPress={() => setMenu(true)} />
          </>
        }
      >
        <View accessibilityRole="tablist" className="flex-row">
          {MODULES.map((m, i) => (
            <Pressable
              key={m.title}
              accessibilityRole="tab"
              accessibilityLabel={m.title}
              accessibilityState={{ selected: module === i }}
              onPress={() => show(i)}
              className="min-h-[48px] flex-1 items-center justify-center active:opacity-60"
            >
              <Icon name={m.icon} size={26} color={module === i ? c.headerForeground : c.headerMuted} />
            </Pressable>
          ))}
        </View>
        <Animated.View style={[{ width: width / MODULES.length, height: 3, backgroundColor: c.headerForeground }, indicator]} />
      </TopBar>

      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={{ width }}>
          <QuranModule />
        </View>
        <View style={{ width }}>
          <BookmarksModule onOpenQuran={() => show(0)} />
        </View>
        <View style={{ width }}>
          <LastReadModule />
        </View>
      </Animated.ScrollView>

      <GoToDialog open={goTo} onClose={() => setGoTo(false)} />
      <MoreMenu open={menu} onClose={() => setMenu(false)} />
      <Drawer open={drawer} onClose={() => setDrawer(false)} />
    </View>
  );
}

function useOpen() {
  const router = useRouter();
  return (kind: Mode, id: number, ayah?: number) =>
    router.push({
      pathname: "/read/[kind]/[id]",
      params: ayah ? { kind, id: String(id), ayah: String(ayah) } : { kind, id: String(id) },
    });
}

/** A white row on the gray ground, as every list in the app is set. */
function Row({ onPress, label, children }: { onPress: () => void; label: string; children: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="mx-stack mb-stack min-h-[76px] flex-row items-center gap-inset rounded-card bg-card px-inset py-item active:bg-secondary"
    >
      {children}
    </Pressable>
  );
}

function QuranModule() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const open = useOpen();
  const [mode, setMode] = useState<Mode>("surah");

  const blocks = (
    <View className="flex-row gap-stack p-stack">
      {BLOCKS.map((b) => {
        const selected = b.mode === mode;
        return (
          <Pressable
            key={b.mode}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => setMode(b.mode)}
            className={cn(
              "min-h-[96px] flex-1 items-center justify-center gap-inline rounded-card border-2 bg-card active:bg-secondary",
              selected ? "border-primary" : "border-card",
            )}
          >
            <Icon name={b.icon} size={30} color={selected ? c.primary : c.mutedForeground} />
            <BnText bold={selected} size={17} className={selected ? "text-primary" : "text-foreground"}>
              {b.label}
            </BnText>
          </Pressable>
        );
      })}
    </View>
  );
  const bottom = { paddingBottom: insets.bottom + 16 };

  if (mode === "page") {
    return (
      <FlatList
        key="page"
        data={PAGES}
        numColumns={PAGE_COLUMNS}
        keyExtractor={String}
        ListHeaderComponent={blocks}
        contentContainerStyle={bottom}
        columnWrapperStyle={{ gap: 8, paddingHorizontal: 8, marginBottom: 8 }}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`পৃষ্ঠা ${bn(item)}`}
            onPress={() => open("page", item)}
            className="min-h-[56px] flex-1 items-center justify-center rounded-card bg-card active:bg-secondary"
          >
            <BnText size={17}>{bn(item)}</BnText>
          </Pressable>
        )}
      />
    );
  }

  if (mode === "para") {
    return (
      <FlatList
        key="para"
        data={PARAS}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={blocks}
        contentContainerStyle={bottom}
        renderItem={({ item }) => (
          <Row label={`পারা ${bn(item.id)}`} onPress={() => open("para", item.id)}>
            <StarBadge value={item.id} />
            <View className="flex-1">
              <BnText size={19}>পারা {bn(item.id)}</BnText>
              <BnText size={14} className="text-muted-foreground">
                শুরু: {surah(item.surah)?.bn}, আয়াত {bn(item.ayah)}
              </BnText>
            </View>
          </Row>
        )}
      />
    );
  }

  return (
    <FlatList
      key="surah"
      data={SURAHS}
      keyExtractor={(s) => String(s.id)}
      ListHeaderComponent={blocks}
      contentContainerStyle={bottom}
      renderItem={({ item }) => <SurahRow item={item} onPress={() => open("surah", item.id)} />}
    />
  );
}

const ART_SHOWN = 42;

function SurahRow({ item, onPress }: { item: Surah; onPress: () => void }) {
  const c = useThemeColors();
  const art = SURAH_ART[item.id];
  return (
    <Row label={item.bn} onPress={onPress}>
      <StarBadge value={item.id} />
      <View className="flex-1">
        <BnText size={19}>{item.bn}</BnText>
        <BnText size={14} className="text-muted-foreground">
          আয়াত - {bn(item.ayahs)}, {PLACE_LABEL[item.place]}
        </BnText>
      </View>
      {art ? (
        <Image
          source={art.source}
          accessibilityLabel={item.ar}
          resizeMode="contain"
          tintColor={c.foreground}
          style={{ width: Math.round((art.width * ART_SHOWN) / ART_HEIGHT), height: ART_SHOWN }}
        />
      ) : null}
    </Row>
  );
}

function EmptyNote({ text, action }: { text: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="items-center gap-inset px-margin pt-pause">
      <BnText size={17} className="text-center text-muted-foreground">
        {text}
      </BnText>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="min-h-[48px] justify-center rounded-control bg-primary px-margin active:opacity-80"
        >
          <BnText size={17} className="text-primary-foreground">
            {action.label}
          </BnText>
        </Pressable>
      ) : null}
    </View>
  );
}

function BookmarksModule({ onOpenQuran }: { onOpenQuran: () => void }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const open = useOpen();
  const toast = useToast();
  const { bookmarks } = useAppState();

  const remove = (mark: Mark) => {
    const before = bookmarks;
    toggleBookmark(mark);
    toast.show({ message: "বুকমার্ক মুছে ফেলা হয়েছে", action: { label: "ফিরিয়ে আনুন", onPress: () => setBookmarks(before) } });
  };

  return (
    <FlatList
      data={bookmarks}
      keyExtractor={(m) => `${m.surah}:${m.ayah}`}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}
      ListEmptyComponent={
        <EmptyNote
          text="কোনো আয়াতের তিন ফোঁটা থেকে বুকমার্ক করলে তা এখানে জমা হবে।"
          action={{ label: "কুরআন খুলুন", onPress: onOpenQuran }}
        />
      }
      renderItem={({ item }) => {
        const name = surah(item.surah)?.bn ?? "";
        return (
          <Row label={`${name}, আয়াত ${bn(item.ayah)}`} onPress={() => open("surah", item.surah, item.ayah)}>
            <StarBadge value={item.surah} />
            <View className="flex-1">
              <BnText size={19}>{name}</BnText>
              <BnText size={14} className="text-muted-foreground">
                আয়াত {bn(item.ayah)}
              </BnText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="বুকমার্ক মুছুন"
              onPress={() => remove(item)}
              className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
            >
              <Icon name="remove" size={22} color={c.mutedForeground} />
            </Pressable>
          </Row>
        );
      }}
    />
  );
}

function LastReadModule() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const open = useOpen();
  const { last } = useAppState();
  const none = "এখনো কিছু পড়া হয়নি";
  const lastSurah = last.surah ? surah(last.surah.surah) : undefined;

  const rows: { icon: IconName; title: string; detail: string; onPress?: () => void }[] = [
    {
      icon: "quran",
      title: "সূরা ভিত্তিক",
      detail: last.surah && lastSurah ? `${lastSurah.bn}, আয়াত ${bn(last.surah.ayah)}` : none,
      onPress: last.surah ? () => open("surah", last.surah!.surah, last.surah!.ayah) : undefined,
    },
    {
      icon: "para",
      title: "পারা ভিত্তিক",
      detail: last.para ? `পারা ${bn(last.para)}` : none,
      onPress: last.para ? () => open("para", last.para!) : undefined,
    },
    {
      icon: "page",
      title: "পৃষ্ঠা ভিত্তিক",
      detail: last.page ? `পৃষ্ঠা ${bn(last.page)}` : none,
      onPress: last.page ? () => open("page", last.page!) : undefined,
    },
  ];

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.title}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}
      renderItem={({ item }) => {
        const body = (
          <>
            <View className="min-h-[48px] min-w-[48px] items-center justify-center">
              <Icon name={item.icon} size={28} color={item.onPress ? c.primary : c.mutedForeground} />
            </View>
            <View className="flex-1">
              <BnText size={19}>{item.title}</BnText>
              <BnText size={14} className="text-muted-foreground">
                {item.detail}
              </BnText>
            </View>
          </>
        );
        return item.onPress ? (
          <Row label={`${item.title}: ${item.detail}`} onPress={item.onPress}>
            {body}
          </Row>
        ) : (
          <View className="mx-stack mb-stack min-h-[76px] flex-row items-center gap-inset rounded-card bg-card px-inset py-item">{body}</View>
        );
      }}
    />
  );
}
