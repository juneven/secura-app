import { Alert, Platform } from "react-native";

export function confirmAction({ title, message, confirmText = "OK", cancelText = "Cancel", destructive = false, onConfirm }) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.confirm(`${title}\n\n${message}`)) {
      onConfirm?.();
    }
    return;
  }

  Alert.alert(
    title,
    message,
    [
      { text: cancelText, style: "cancel" },
      {
        text: confirmText,
        style: destructive ? "destructive" : "default",
        onPress: () => {
          onConfirm?.();
        },
      },
    ],
    { cancelable: true },
  );
}
