import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { APP_NAME, INFO_PAGES, type InfoSlug } from "@/lib/app";
import { tempo } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

import { BnText } from "./BnText";
import { Icon, type IconName } from "./Icon";

const ITEMS: { icon: IconName; label: string; to: InfoSlug | "settings" }[] = [
  { icon: "author", label: INFO_PAGES.intro, to: "intro" },
  { icon: "settings", label: "সেটিংস", to: "settings" },
  { icon: "donate", label: INFO_PAGES.donate, to: "donate" },
  { icon: "rating", label: INFO_PAGES.rating, to: "rating" },
  { icon: "privacy", label: INFO_PAGES.privacy, to: "privacy" },
  { icon: "books", label: INFO_PAGES.books, to: "books" },
  { icon: "contact", label: INFO_PAGES.contact, to: "contact" },
  { icon: "apps", label: INFO_PAGES.apps, to: "apps" },
];

const SPRING = { dampingRatio: 1, duration: tempo.card };

/** The panel that slides in from the left edge. Drag it left, tap outside or press back to close it. */
export function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const panel = Math.min(320, Math.round(width * 0.84));
  const [shown, setShown] = useState(false);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (open) {
      setShown(true);
      progress.value = withSpring(1, SPRING);
      return;
    }
    progress.value = withSpring(0, SPRING, (finished) => {
      if (finished) scheduleOnRN(setShown, false);
    });
  }, [open, progress]);

  useEffect(() => {
    if (!open) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [open, onClose]);

  const pan = usePanGesture({
    activeOffsetX: [-12, 1000],
    failOffsetY: [-16, 16],
    onUpdate: (e) => {
      "worklet";
      progress.value = Math.min(1, Math.max(0, 1 + e.translationX / panel));
    },
    onDeactivate: (e) => {
      "worklet";
      if (progress.value < 0.6 || e.velocityX < -600) scheduleOnRN(onClose);
      else progress.value = withSpring(1, SPRING);
    },
  });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: (progress.value - 1) * panel }] }));
  const dim = useAnimatedStyle(() => ({ opacity: progress.value * 0.5 }));

  if (!shown) return null;

  const openItem = (to: InfoSlug | "settings") => {
    onClose();
    if (to === "settings") router.push("/settings");
    else router.push({ pathname: "/info/[slug]", params: { slug: to } });
  };

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "black" }, dim]}>
        <Pressable accessibilityRole="button" accessibilityLabel="মেনু বন্ধ করুন" onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, left: 0, width: panel, backgroundColor: c.card }, slide]}>
          <View className="bg-header px-margin pb-margin" style={{ paddingTop: insets.top + 32 }}>
            <BnText bold size={26} className="text-header-foreground">
              {APP_NAME}
            </BnText>
          </View>
          <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
            {ITEMS.map((item, i) => (
              <View key={item.to}>
                {i === 4 ? <View className="my-stack h-hairline bg-border" /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openItem(item.to)}
                  className="min-h-[52px] flex-row items-center gap-margin px-margin active:bg-secondary"
                >
                  <Icon name={item.icon} color={c.foreground} />
                  <BnText size={17} className="flex-1">
                    {item.label}
                  </BnText>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
