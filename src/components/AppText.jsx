import { StyleSheet, Text } from "react-native";
import { TEXT_SCALE, useSettings } from "@/services/settings";

export function scaleTextStyle(style, enabled) {
  if (!enabled) return style;

  const flat = StyleSheet.flatten(style) ?? {};
  const next = { ...flat };

  next.fontSize = (flat.fontSize ?? 14) * TEXT_SCALE;

  if (typeof flat.lineHeight === "number") {
    next.lineHeight = flat.lineHeight * TEXT_SCALE;
  }

  return next;
}

export default function AppText({ style, ...rest }) {
  const { largeText } = useSettings();

  return <Text {...rest} style={scaleTextStyle(style, largeText)} />;
}
