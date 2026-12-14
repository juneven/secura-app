import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import Text from "@/components/AppText";

const TONES = {
  info: {
    icon: "information-circle",
    color: "#2563EB",
    soft: "#DBEAFE",
  },
  success: {
    icon: "checkmark-circle",
    color: "#16A34A",
    soft: "#DCFCE7",
  },
  warning: {
    icon: "alert-circle",
    color: "#D97706",
    soft: "#FEF3C7",
  },
  error: {
    icon: "close-circle",
    color: "#DC2626",
    soft: "#FEE2E2",
  },
};

export default function AppDialog({
  visible,
  tone = "info",
  title,
  message,
  buttonText = "OK",
  onClose,
}) {
  const ui = TONES[tone] ?? TONES.info;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View style={styles.card}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: ui.soft },
            ]}
          >
            <Ionicons
              name={ui.icon}
              size={24}
              color={ui.color}
            />
          </View>

          <Text style={styles.title}>
            {title}
          </Text>

          <Text style={styles.message}>
            {message}
          </Text>

          <Pressable
            style={[
              styles.button,
              { backgroundColor: ui.color },
            ]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>
              {buttonText}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 27, 51, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },

  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F1B33",
    textAlign: "center",
    marginBottom: 10,
  },

  message: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4B5D79",
    textAlign: "center",
    marginBottom: 20,
  },

  button: {
    minWidth: 120,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});