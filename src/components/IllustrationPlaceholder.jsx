import { Illustrations } from "@/constants/assets";
import { Image } from "expo-image";

export default function IllustrationPlaceholder({ name, size = 120 }) {
  return (
    <Image
      source={Illustrations[name]}
      style={{
        width: size,
        height: size,
      }}
      contentFit="contain"
      accessible={false}
    />
  );
}
