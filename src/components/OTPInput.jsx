import { useRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Text from "@/components/AppText";

import { Colors } from "@/constants/colors";

// Input OTP menggunakan satu TextInput tersembunyi
// Mendukung paste dan autofill kode OTP
export default function OTPInput({ value, onChange, length = 6, editable = true }) {
  const inputRef = useRef(null);

  // Menggabungkan array OTP menjadi string
  const code = value.join("");

  // Menangani perubahan input OTP
  const onChangeText = (text) => {
    // Hanya menerima angka sesuai panjang OTP
    const digits = text.replace(/\D/g, "").slice(0, length);

    // Mengubah string menjadi array OTP
    const nextCode = Array.from({ length }, (_, i) => digits[i] ?? "");

    onChange(nextCode);
  };

  // Membuka keyboard ketika area OTP ditekan
  const focusInput = () => {
    if (!editable) return;

    inputRef.current?.focus();
  };

  return (
    <Pressable style={styles.row} onPress={focusInput} accessibilityRole="button" accessibilityLabel={`${length}-digit code`}>
      {Array.from({ length }, (_, i) => {
        const active = editable && i === Math.min(code.length, length - 1);

        return (
          <View key={i} style={[styles.box, active && styles.active]}>
            <Text style={styles.digit}>{value[i] ?? ""}</Text>
          </View>
        );
      })}

      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    width: "100%",
  },

  box: {
    width: 46,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  active: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },

  digit: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
  },

  hidden: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0,
  },
});