import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BnText } from "@/components/app/BnText";
import { Icon } from "@/components/app/Icon";
import { TopBar } from "@/components/app/TopBar";
import { bn } from "@/lib/bn";
import { type Appearance, setAppearance, setTextSize, SIZE, useAppState } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: "system", label: "ফোনের সেটিং অনুযায়ী" },
  { value: "light", label: "লাইট মোড" },
  { value: "dark", label: "নাইট মোড" },
];

export default function SettingsScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { appearance, arSize, bnSize } = useAppState();

  return (
    <View className="flex-1 bg-background">
      <TopBar title="সেটিংস" />
      <ScrollView contentContainerStyle={{ padding: 8, paddingBottom: insets.bottom + 16 }}>
        <View className="mx-inset mb-stack mt-item">
          <BnText bold size={15} className="text-primary">
            প্রদর্শন
          </BnText>
        </View>
        <View accessibilityRole="radiogroup" className="rounded-card bg-card">
          {APPEARANCES.map((a) => {
            const selected = a.value === appearance;
            return (
              <Pressable
                key={a.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setAppearance(a.value)}
                className="min-h-[52px] flex-row items-center gap-inset px-inset active:bg-secondary"
              >
                <View
                  className={selected ? "border-primary" : "border-muted-foreground"}
                  style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" }}
                >
                  {selected ? <View className="bg-primary" style={{ width: 12, height: 12, borderRadius: 6 }} /> : null}
                </View>
                <BnText size={17} className="flex-1">
                  {a.label}
                </BnText>
              </Pressable>
            );
          })}
        </View>

        <View className="mx-inset mb-stack mt-group">
          <BnText bold size={15} className="text-primary">
            লেখার আকার
          </BnText>
        </View>
        <View className="gap-stack">
          <SizeRow label="আরবী লেখা" value={arSize} min={SIZE.ar.min} max={SIZE.ar.max} onChange={(v) => setTextSize("ar", v)} color={c.foreground}>
            <Text className="text-foreground" style={{ fontSize: arSize, lineHeight: Math.round(arSize * 2), writingDirection: "rtl", textAlign: "right" }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </Text>
          </SizeRow>
          <SizeRow label="বাংলা লেখা" value={bnSize} min={SIZE.bn.min} max={SIZE.bn.max} onChange={(v) => setTextSize("bn", v)} color={c.foreground}>
            <BnText size={bnSize}>বাংলা লেখা এই আকারে দেখাবে।</BnText>
          </SizeRow>
        </View>
      </ScrollView>
    </View>
  );
}

function SizeRow({
  label,
  value,
  min,
  max,
  onChange,
  color,
  children,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  color: string;
  children: React.ReactNode;
}) {
  const step = (by: number, icon: "minus" | "plus", name: string) => {
    const disabled = by < 0 ? value <= min : value >= max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ${name}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(value + by)}
        className="min-h-[48px] min-w-[48px] items-center justify-center rounded-control bg-muted active:opacity-60"
        style={{ opacity: disabled ? 0.4 : 1 }}
      >
        <Icon name={icon} color={color} />
      </Pressable>
    );
  };
  return (
    <View className="rounded-card bg-card p-inset">
      <View className="flex-row items-center gap-item">
        <BnText size={17} className="flex-1">
          {label}
        </BnText>
        {step(-2, "minus", "ছোট করুন")}
        <BnText size={17} style={{ minWidth: 36, textAlign: "center" }}>
          {bn(value)}
        </BnText>
        {step(2, "plus", "বড় করুন")}
      </View>
      <View className="mt-item">{children}</View>
    </View>
  );
}
