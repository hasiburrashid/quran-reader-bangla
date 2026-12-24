import { requireOptionalNativeModule } from "expo";
import type { RefObject } from "react";
import { Platform, Share, TurboModuleRegistry, type ViewInstance } from "react-native";

// These parts live in the phone's app shell; an older shell may not have them yet, so each is checked before use.
const web = Platform.OS === "web";
const hasClipboard = web || requireOptionalNativeModule("ExpoClipboard") != null;
const hasSharing = !web && requireOptionalNativeModule("ExpoSharing") != null;
const hasViewShot = !web && TurboModuleRegistry.get("RNViewShot") != null;

/** Each resolves false when the phone cannot do it, so the screen can say so. */
export async function copyText(text: string): Promise<boolean> {
  if (!hasClipboard) return false;
  try {
    const Clipboard = require("expo-clipboard") as typeof import("expo-clipboard");
    return await Clipboard.setStringAsync(text);
  } catch {
    return false;
  }
}

export async function shareText(text: string): Promise<boolean> {
  try {
    await Share.share({ message: text });
    return true;
  } catch {
    return false;
  }
}

export async function shareShot(view: RefObject<ViewInstance | null>): Promise<boolean> {
  if (!hasSharing || !hasViewShot || !view.current) return false;
  try {
    const { captureRef } = require("react-native-view-shot") as typeof import("react-native-view-shot");
    const Sharing = require("expo-sharing") as typeof import("expo-sharing");
    const uri = await captureRef(view, { format: "png", quality: 1 });
    await Sharing.shareAsync(uri, { mimeType: "image/png" });
    return true;
  } catch {
    return false;
  }
}
