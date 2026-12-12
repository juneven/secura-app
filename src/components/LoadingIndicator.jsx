import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import Text from "@/components/AppText";

import { Colors } from "@/constants/colors";
import PrimaryButton from "./PrimaryButton";

const DEFAULT_MESSAGE = {
  loading: "Loading...",
  slow: "Slow connection, please wait...",
  error: "Failed to load.",
  success: "",
};

// Progress bar animasi tanpa persentase
export function IndeterminateBar({ tone = "light" }) {
  const [trackW, setTrackW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  const segW = trackW * 0.35;

  useEffect(() => {
    if (!trackW) return;

    x.setValue(-segW);

    const loop = Animated.loop(
      Animated.timing(x, {
        toValue: trackW,
        duration: 1100,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );

    loop.start();

    return () => loop.stop();
  }, [trackW, segW, x]);

  const light = tone === "light";

  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: light ? "rgba(255,255,255,0.35)" : Colors.secondary,
        },
      ]}
      onLayout={(e) => {
        const width = e.nativeEvent.layout.width;

        if (width !== trackW) {
          setTrackW(width);
        }
      }}
      accessibilityRole="progressbar"
    >
      <Animated.View
        style={{
          width: segW,
          height: "100%",
          borderRadius: 4,
          backgroundColor: light ? Colors.white : Colors.primary,
          transform: [{ translateX: x }],
        }}
      />
    </View>
  );
}

// Komponen utama indikator loading
export default function LoadingIndicator({ state, message, onRetry, progress, tone = "dark", secondaryAction }) {
  // Tidak menampilkan indikator ketika berhasil
  if (state === "success") return null;

  const light = tone === "light";

  const color = light ? Colors.white : Colors.textPrimary;

  const text = message ?? DEFAULT_MESSAGE[state];

  // Gunakan progress hanya jika berupa angka valid
  const hasProgress = typeof progress === "number" && Number.isFinite(progress);

  // Pastikan progress selalu berada pada rentang 0-1
  const progressPercent = hasProgress ? Math.round(Math.min(Math.max(progress, 0), 1) * 100) : null;

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      {state === "error" ? null : hasProgress ? (
        <View
          style={[
            styles.track,
            {
              backgroundColor: light ? "rgba(255,255,255,0.35)" : Colors.secondary,
            },
          ]}
        >
          <View
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              borderRadius: 4,
              backgroundColor: light ? Colors.white : Colors.primary,
            }}
          />
        </View>
      ) : (
        <ActivityIndicator size="large" color={light ? Colors.white : Colors.primary} />
      )}

      {text ? <Text style={[styles.text, { color }]}>{text}</Text> : null}

      {state === "error" && onRetry ? <PrimaryButton title="Try Again" onPress={onRetry} style={styles.retry} /> : null}

      {state === "error" && secondaryAction ? (
        <Pressable onPress={secondaryAction.onPress} hitSlop={10} accessibilityRole="button" style={styles.secondary}>
          <Text style={[styles.secondaryText, { color }]}>{secondaryAction.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    width: "100%",
  },

  text: {
    marginTop: 12,
    fontSize: 14,
    textAlign: "center",
  },

  retry: {
    marginTop: 16,
    maxWidth: 220,
  },

  secondary: {
    marginTop: 14,
  },

  secondaryText: {
    fontSize: 13,
    fontWeight: "600",
    textDecorationLine: "underline",
  },

  track: {
    width: "80%",
    maxWidth: 320,
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
});