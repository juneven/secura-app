import { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Text, { scaleTextStyle } from "@/components/AppText";
import { useSettings } from "@/services/settings";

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
  const isEmail = keyboardType === "email-address";
  const { largeText } = useSettings();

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
          !isEmail && hasValue && !focused && !hasError && styles.filled,
          !isEmail && focused && styles.focused,
          isEmail && focused && styles.emailFocused,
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
          style={scaleTextStyle([styles.input, isEmail && Platform.OS === "web" && styles.noOutline], largeText)}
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
                ? "Show password"
                : "Hide password"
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

  emailFocused: {
    borderColor: "transparent",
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

  noOutline: {
    outlineStyle: "none",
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