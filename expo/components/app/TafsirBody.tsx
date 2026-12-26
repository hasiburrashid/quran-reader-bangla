import { useMemo } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bn } from "@/lib/bn";
import { useAppState } from "@/lib/store";
import type { Block, Span, TafsirDoc } from "@/lib/tafsir";
import { useThemeColors } from "@/lib/theme";

import { AR_FONTS, ArText } from "./ArText";
import { BN_FONT, BN_FONT_BOLD, BnText } from "./BnText";
import { useJump } from "./useJump";

type Row = { kind: "block"; block: Block } | { kind: "rule" } | { kind: "note"; number: number; spans: Span[] };

/**
 * The publisher's tafsir as they set it: headings, bold, italic and Arabic kept, paragraphs justified, and every
 * footnote at the very bottom under its number. `start` is the paragraph to open at.
 */
export function TafsirBody({ doc, start = 0 }: { doc: TafsirDoc; start?: number }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { bnSize, arSize, arFont } = useAppState();

  const rows = useMemo<Row[]>(
    () => [
      ...doc.blocks.map((block): Row => ({ kind: "block", block })),
      ...(doc.notes.length > 0 ? [{ kind: "rule" } as Row] : []),
      ...doc.notes.map((spans, i): Row => ({ kind: "note", number: doc.firstNote + i, spans })),
    ],
    [doc],
  );
  const { ref, jump, onScrollToIndexFailed } = useJump<Row>(start);
  const toNote = (number: number) => jump(doc.blocks.length + 1 + number - doc.firstNote);

  // Arabic words stand a little taller than the Bangla around them, so the lines are set wide enough for both.
  const spans = (list: Span[], size: number) =>
    list.map((s, i) =>
      s.n !== undefined ? (
        <Text key={i} accessibilityRole="link" accessibilityLabel={`টীকা ${bn(s.n)}`} onPress={() => toNote(s.n ?? 0)} style={{ fontFamily: BN_FONT_BOLD, fontSize: Math.round(size * 0.7), color: c.primary }}>
          {" "}
          {bn(s.n)}
        </Text>
      ) : s.ar ? (
        <Text key={i} style={{ fontFamily: AR_FONTS[arFont], fontSize: Math.round(size * 1.15) }}>
          {s.t}
        </Text>
      ) : (
        <Text key={i} style={{ fontFamily: s.b ? BN_FONT_BOLD : BN_FONT, fontStyle: s.i ? "italic" : "normal" }}>
          {s.t}
        </Text>
      ),
    );

  return (
    <FlatList
      ref={ref}
      data={rows}
      keyExtractor={(_, i) => String(i)}
      initialNumToRender={Math.max(12, start + 4)}
      onScrollToIndexFailed={onScrollToIndexFailed}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: insets.bottom + 24 }}
      renderItem={({ item }) => {
        if (item.kind === "rule") {
          return <View className="mx-margin mb-item mt-group bg-border" style={{ height: 1 }} />;
        }
        if (item.kind === "note") {
          const size = Math.max(14, bnSize - 5);
          return (
            <View className="mx-margin mb-stack flex-row gap-stack">
              <BnText bold size={size} className="text-primary" style={{ minWidth: 30 }}>
                {bn(item.number)}.
              </BnText>
              <View className="flex-1">
                <BnText selectable size={size} className="text-muted-foreground" style={{ textAlign: "justify", lineHeight: Math.round(size * 1.9) }}>
                  {spans(item.spans, size)}
                </BnText>
              </View>
            </View>
          );
        }
        const { block } = item;
        const align = block.a === "c" ? "center" : block.a === "r" ? "right" : block.k === "h" ? "left" : "justify";
        if (block.k === "ar") {
          return (
            <View className="mx-margin mb-item">
              <ArText selectable size={arSize} align="center">
                {block.s.map((s) => s.t ?? "").join("")}
              </ArText>
            </View>
          );
        }
        return (
          <View className={block.k === "h" ? "mx-margin mb-stack mt-item" : "mx-margin mb-item"}>
            <BnText
              selectable
              accessibilityRole={block.k === "h" ? "header" : undefined}
              size={bnSize}
              className={block.k === "h" ? "text-primary" : undefined}
              style={{ textAlign: align, lineHeight: Math.round(bnSize * 1.9) }}
            >
              {spans(block.s, bnSize)}
            </BnText>
          </View>
        );
      }}
    />
  );
}
