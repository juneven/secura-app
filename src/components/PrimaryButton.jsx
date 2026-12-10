import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Text from "@/components/AppText";

import { Colors } from "@/constants/colors";

// Tombol utama yang dapat digunakan kembali
export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "solid",
  leftIcon,
  style,
  textStyle,
}) {
  // Nonaktifkan tombol ketika disabled atau loading
  const inactive = disabled || loading;

  // Menentukan variasi tombol
  const solid = variant === "solid";

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{
        disabled: inactive,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.base,
        solid ? styles.solid : styles.outline,
        inactive && styles.inactive,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={solid ? Colors.white : Colors.primary} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconWrap}>{leftIcon}</View> : null}
          <Text
            style={[
              styles.text,
              {
                color: solid ? Colors.white : Colors.primary,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    minHeight: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  solid: {
    backgroundColor: Colors.primary,
    shadowColor: "#0F1B33",
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 2,
  },

  outline: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  inactive: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.85,
  },

  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});