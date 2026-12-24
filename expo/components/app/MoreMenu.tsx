import { useRouter } from "expo-router";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { INFO_PAGES } from "@/lib/app";

import { BnText } from "./BnText";

/** The three-dot menu: settings and the publisher's adopted policy. */
export function MoreMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const items = [
    { label: "সেটিংস", onPress: () => router.push("/settings") },
    { label: INFO_PAGES.policy, onPress: () => router.push({ pathname: "/info/[slug]", params: { slug: "policy" } }) },
  ];
  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="মেনু বন্ধ করুন" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View
        className="rounded-control bg-card py-stack"
        style={{
          position: "absolute",
          top: insets.top + 8,
          right: 8,
          minWidth: 220,
          elevation: 6,
          shadowColor: "black",
          shadowOpacity: 0.2,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        {items.map((item) => (
          <Pressable
            key={item.label}
            accessibilityRole="menuitem"
            onPress={() => {
              onClose();
              item.onPress();
            }}
            className="min-h-[48px] justify-center px-margin active:bg-secondary"
          >
            <BnText size={17}>{item.label}</BnText>
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}
