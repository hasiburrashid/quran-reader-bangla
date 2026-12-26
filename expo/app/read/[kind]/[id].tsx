import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, View, type ViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ArText } from "@/components/app/ArText";
import { type AyahAction, AyahMenu } from "@/components/app/AyahMenu";
import { BnText } from "@/components/app/BnText";
import { Icon } from "@/components/app/Icon";
import { StarBadge } from "@/components/app/StarBadge";
import { BarButton, TopBar } from "@/components/app/TopBar";
import { useJump } from "@/components/app/useJump";
import { useToast } from "@/components/ui/Toast";
import { ayahText, surahStats } from "@/lib/ayah";
import { bn, parseNumber } from "@/lib/bn";
import { isMarked } from "@/lib/bookmarks";
import { type Ayah, CONTENT } from "@/lib/content";
import { PAGE_COUNT, PARA_STARTS, surah, surahTitle } from "@/lib/quran";
import { copyText, shareShot, shareText } from "@/lib/share";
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

type Shot = React.RefObject<ViewInstance | null>;

function SurahScreen({ id, target }: { id: number; target: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const { bookmarks, arSize, bnSize } = useAppState();
  const info = surah(id);
  const content = CONTENT[id];
  const start = Number.isNaN(target) ? 1 : target;
  const [menu, setMenu] = useState<{ number: number; shot: Shot } | null>(null);
  const { ref, onScrollToIndexFailed } = useJump<Ayah>(Math.min(start, content?.ayahs.length ?? 1) - 1);

  useEffect(() => {
    setLast({ surah: { surah: id, ayah: start } });
  }, [id, start]);

  if (!info) return null;
  const title = surahTitle(info);
  const tafsir = (ayah?: number) =>
    router.push({ pathname: "/tafsir/[id]", params: ayah === undefined ? { id: String(id) } : { id: String(id), ayah: String(ayah) } });
  const say = (message: string) => toast.show({ message });
  const done = (ok: boolean, message?: string) => {
    if (!ok) say("এই ফোনে এটি করা যাচ্ছে না।");
    else if (message) say(message);
  };

  const actions = (): AyahAction[] | null => {
    const ayah = menu ? content?.ayahs[menu.number - 1] : undefined;
    if (!menu || !ayah) return null;
    const mark = { surah: id, ayah: menu.number };
    const marked = isMarked(bookmarks, mark);
    const text = ayahText(info.bn, menu.number, ayah);
    return [
      { icon: "play", label: "আয়াতটি প্লে করুন", onPress: () => say("তিলাওয়াতের অডিও এখনো যোগ করা হয়নি।") },
      { icon: "tafsir", label: "তাফসীর দেখুন", onPress: () => tafsir(menu.number) },
      {
        icon: "pin",
        label: "আয়াত পিন",
        onPress: () => {
          setLast({ surah: mark });
          say("আয়াতটি সর্বশেষ পঠিত হিসাবে রাখা হয়েছে।");
        },
      },
      {
        icon: marked ? "bookmarkOn" : "bookmark",
        label: marked ? "বুকমার্ক মুছুন" : "বুকমার্ক",
        onPress: () => {
          toggleBookmark(mark);
          say(marked ? "বুকমার্ক মুছে ফেলা হয়েছে।" : "বুকমার্ক করা হয়েছে।");
        },
      },
      { icon: "copy", label: "আয়াত কপি", onPress: () => void copyText(text).then((ok) => done(ok, "আয়াত কপি হয়েছে।")) },
      { icon: "share", label: "আয়াত শেয়ার করুন", onPress: () => void shareText(text).then((ok) => done(ok)) },
      // After the menu has left the screen, so it is not in the picture.
      { icon: "photo", label: "স্ক্রিনশট শেয়ার", onPress: () => setTimeout(() => void shareShot(menu.shot).then((ok) => done(ok)), 350) },
    ];
  };

  return (
    <View className="flex-1 bg-background">
      <TopBar title={title} actions={<BarButton icon="tafsir" label="তাফসীর" onPress={() => tafsir()} />} />
      <FlatList
        ref={ref}
        data={content?.ayahs ?? []}
        keyExtractor={(_, i) => String(i)}
        onScrollToIndexFailed={onScrollToIndexFailed}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}
        ListHeaderComponent={
          <Pressable
            accessibilityLabel="সূরা পরিচিতি"
            onPress={() => tafsir(0)}
            onLongPress={() => {}}
            className="mx-stack mb-stack items-center gap-inline rounded-card bg-card px-inset py-inset"
          >
            <BnText selectable size={bnSize + 2} style={{ textAlign: "center" }}>
              <BnText bold size={bnSize + 2}>
                {info.bn}
              </BnText>
              {info.meaning ? ` ${info.meaning}` : ""}
            </BnText>
            {content?.note ? (
              <BnText selectable bold size={Math.max(15, bnSize - 4)} style={{ textAlign: "center" }}>
                ॥ {content.note} ॥
              </BnText>
            ) : null}
            <BnText selectable size={Math.max(15, bnSize - 4)} className="text-muted-foreground" style={{ textAlign: "center" }}>
              {surahStats({ surah: id, ruku: content?.ruku, ayahs: info.ayahs, words: content?.words, letters: content?.letters })}
            </BnText>
            {content?.opening ? (
              <ArText selectable size={arSize} align="center">
                {content.opening}
              </ArText>
            ) : null}
            {content?.openingBn ? (
              <BnText selectable size={bnSize} style={{ textAlign: "center" }}>
                {content.openingBn}
              </BnText>
            ) : null}
            {content ? null : (
              <View className="pt-item">
                <BnText size={16} className="text-center text-muted-foreground">
                  এই সূরার লেখা এখনো যোগ করা হয়নি।
                </BnText>
              </View>
            )}
          </Pressable>
        }
        renderItem={({ item, index }) => (
          <AyahCard
            number={index + 1}
            ayah={item}
            marked={isMarked(bookmarks, { surah: id, ayah: index + 1 })}
            highlighted={index + 1 === target}
            onTafsir={() => tafsir(index + 1)}
            onMenu={(shot) => setMenu({ number: index + 1, shot })}
          />
        )}
      />
      <AyahMenu title={menu ? `${info.bn}, আয়াত ${bn(menu.number)}` : ""} actions={actions()} onClose={() => setMenu(null)} />
    </View>
  );
}

/** One ayah: a tap opens its tafsir, holding a word selects text to copy, the three dots open the rest. */
function AyahCard({
  number,
  ayah,
  marked,
  highlighted,
  onTafsir,
  onMenu,
}: {
  number: number;
  ayah: Ayah;
  marked: boolean;
  highlighted: boolean;
  onTafsir: () => void;
  onMenu: (shot: Shot) => void;
}) {
  const c = useThemeColors();
  const { arSize, bnSize } = useAppState();
  const shot = useRef<ViewInstance>(null);
  // Holding selects text; without a long-press handler the release would count as a tap.
  const hold = () => {};

  return (
    <View ref={shot} collapsable={false} className={cn("mx-stack mb-stack rounded-card px-inset pb-item", highlighted ? "bg-secondary" : "bg-card")}>
      <View className="flex-row items-center justify-between pt-stack">
        <View className="flex-row items-center gap-stack">
          <StarBadge value={number} size={40} />
          {marked ? <Icon name="bookmarkOn" size={20} color={c.primary} /> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`আয়াত ${bn(number)}-এর মেনু`}
          onPress={() => onMenu(shot)}
          className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
        >
          <Icon name="more" color={c.mutedForeground} />
        </Pressable>
      </View>
      <Pressable accessibilityLabel={`আয়াত ${bn(number)}-এর তাফসীর`} onPress={onTafsir} onLongPress={hold}>
        <ArText selectable size={arSize} onPress={onTafsir} onLongPress={hold}>
          {ayah.ar}
        </ArText>
        {ayah.bn ? (
          <View className="mt-stack">
            <BnText selectable size={bnSize} onPress={onTafsir} onLongPress={hold} style={{ textAlign: "justify" }}>
              {ayah.bn}
            </BnText>
          </View>
        ) : null}
      </Pressable>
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
      <Note text={`এই পারা শুরু হয়েছে ${info?.bn ?? ""}, আয়াত ${bn(startAyah)} থেকে। পারা ধরে পড়ার লেখা এখনো যোগ করা হয়নি।`}>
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
