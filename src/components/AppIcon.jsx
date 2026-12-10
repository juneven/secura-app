import { Logo } from "@/constants/assets";
import { Image } from "expo-image";
import { View } from "react-native";

const AVAILABLE = ["logo"];

export function hasAsset(name) {
  return AVAILABLE.includes(name);
}

export default function AppIcon({ name, size = 160 }) {
  const scale = size / Logo.box.width;
  const full = Logo.canvas * scale;

  return (
    <View
      style={{
        width: size,
        height: Logo.box.height * scale,
        overflow: "hidden",
      }}
      accessible
      accessibilityLabel="Secura"
    >
      <Image
        source={Logo.source}
        contentFit="fill"
        style={{
          position: "absolute",
          width: full,
          height: full,
          left: -Logo.box.x * scale,
          top: -Logo.box.y * scale,
        }}
      />
    </View>
  );
}
