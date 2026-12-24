import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeColors } from "@/lib/theme";

import { BnText } from "./BnText";
import { Icon, type IconName } from "./Icon";

export function BarButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
    >
      <Icon name={icon} color={c.headerForeground} />
    </Pressable>
  );
}

/** The teal bar at the top of every screen: a leading button, the screen's name, and its actions. */
export function TopBar({ title, leading, actions, children }: { title: string; leading?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View className="bg-header" style={{ paddingTop: insets.top }}>
      <View className="min-h-[56px] flex-row items-center px-inline">
        {leading ?? <BarButton icon="back" label="পেছনে যান" onPress={() => router.back()} />}
        <View className="ml-stack flex-1">
          <BnText accessibilityRole="header" bold size={20} className="text-header-foreground">
            {title}
          </BnText>
        </View>
        {actions}
      </View>
      {children}
    </View>
  );
}
