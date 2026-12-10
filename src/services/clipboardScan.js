import * as Clipboard from "expo-clipboard";
import { Platform } from "react-native";

const URL_PATTERN = /^(https?:\/\/|www\.)\S+$/i;

export function extractLink(text) {
  if (typeof text !== "string") return null;

  const value = text.trim();

  return value && URL_PATTERN.test(value) ? value : null;
}

async function webReadAllowed() {
  if (typeof navigator === "undefined" || !navigator.clipboard?.readText || !navigator.permissions?.query) {
    return false;
  }

  try {
    const status = await navigator.permissions.query({ name: "clipboard-read" });
    return status.state === "granted";
  } catch {
    return false;
  }
}

export async function hasClipboardAccess() {
  if (Platform.OS === "web") return webReadAllowed();

  return true;
}

export async function readCopiedLink() {
  try {
    if (Platform.OS === "web") {
      if (!(await webReadAllowed())) return null;

      return extractLink(await navigator.clipboard.readText());
    }

    if (!(await Clipboard.hasStringAsync())) return null;

    return extractLink(await Clipboard.getStringAsync());
  } catch {
    return null;
  }
}

export async function requestWebClipboardAccess() {
  if (Platform.OS !== "web" || typeof navigator === "undefined" || !navigator.clipboard?.readText) {
    return false;
  }

  try {
    await navigator.clipboard.readText();
    return true;
  } catch {
    return false;
  }
}
