import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Colors } from "@/constants/colors";
import FieldIcon from "./FieldIcon";

export default function AuthInput({
  leftIcon,
  label,
  isPassword = false,
  error,
  forceError = false,
  keyboardType,
  value,
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}) {
  // Input State
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);

  const hasValue = typeof value === "string" && value.length > 0;
  const hasError = Boolean(error) || forceError;

  // Menentukan warna ikon berdasarkan kondisi input
  const iconColor = hasError
    ? Colors.error
    : focused
      ? Colors.primary
      : hasValue
        ? Colors.textPrimary
        : Colors.textSecondary;

  // Menampilkan atau menyembunyikan password
  const togglePassword = () => {
    setHidden((prev) => !prev);
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.field,
          hasValue && !focused && !hasError && styles.filled,
          focused && styles.focused,
          hasError && styles.errorBorder,
        ]}
      >
        {leftIcon && (
          <FieldIcon
            name={leftIcon}
            color={iconColor}
          />
        )}

        <TextInput
          {...rest}
          value={value}
          style={styles.input}
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry={isPassword && hidden}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />

        {isPassword && (
          <Pressable
            onPress={togglePassword}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              hidden
                ? "Tampilkan password"
                : "Sembunyikan password"
            }
          >
            <Text style={styles.toggle}>
              {hidden ? "Show" : "Hide"}
            </Text>
          </Pressable>
        )}
      </View>

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    marginBottom: 14,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 6,
    marginLeft: 2,
  },

  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 14,
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },

  filled: {
    borderColor: "#A9C0DC",
  },

  focused: {
    borderColor: Colors.primary,
  },

  errorBorder: {
    borderColor: Colors.error,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 12,
  },

  toggle: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },

  error: {
    marginTop: 6,
    marginLeft: 4,
    fontSize: 12,
    color: Colors.error,
  },
});