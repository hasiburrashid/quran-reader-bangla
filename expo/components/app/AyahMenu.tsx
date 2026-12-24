import { Modal, Pressable, StyleSheet, View } from "react-native";

import { useThemeColors } from "@/lib/theme";

import { BnText } from "./BnText";
import { Icon, type IconName } from "./Icon";

export interface AyahAction {
  icon: IconName;
  label: string;
  onPress: () => void;
}

/** What can be done with one ayah, opened from its three dots. */
export function AyahMenu({ title, actions, onClose }: { title: string; actions: AyahAction[] | null; onClose: () => void }) {
  const c = useThemeColors();
  return (
    <Modal transparent visible={actions !== null} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center px-margin">
        <Pressable accessibilityLabel="মেনু বন্ধ করুন" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: "black", opacity: 0.5 }]} />
        <View accessibilityRole="menu" className="w-full rounded-card bg-card py-stack" style={{ maxWidth: 420 }}>
          <View className="px-margin py-stack">
            <BnText bold size={15} className="text-primary">
              {title}
            </BnText>
          </View>
          {(actions ?? []).map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="menuitem"
              onPress={() => {
                onClose();
                action.onPress();
              }}
              className="min-h-[52px] flex-row items-center gap-margin px-margin active:bg-secondary"
            >
              <Icon name={action.icon} color={c.primary} />
              <BnText size={17} className="flex-1">
                {action.label}
              </BnText>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}
