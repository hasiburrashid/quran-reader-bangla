import { useCallback, useEffect, useRef } from "react";
import type { FlatList } from "react-native";

/**
 * Opens a list at a row and lets it jump to any other. Rows are of unknown height, so a jump past what has been
 * measured lands near the row first and is tried again once more rows are laid out.
 */
export function useJump<T>(start: number) {
  const ref = useRef<FlatList<T>>(null);
  const tries = useRef(0);

  const jump = useCallback((index: number) => {
    tries.current = 0;
    ref.current?.scrollToIndex({ index, animated: false });
  }, []);

  useEffect(() => {
    if (start <= 0) return;
    const id = requestAnimationFrame(() => jump(start));
    return () => cancelAnimationFrame(id);
  }, [start, jump]);

  const onScrollToIndexFailed = useCallback((info: { index: number; averageItemLength: number }) => {
    if (tries.current++ > 15) return;
    ref.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
    setTimeout(() => ref.current?.scrollToIndex({ index: info.index, animated: false }), 80);
  }, []);

  return { ref, jump, onScrollToIndexFailed };
}
