import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";

import Text from "@/components/AppText";

import styles from "./homeStyles";

const SCAN_STATES = {
  idle: {
    title: "Ready to scan",
    subtitle: "Check suspicious links anytime.",
    icon: "scan-outline",
    color: "#2563EB",
  },

  scanning: {
    title: "Scanning link...",
    subtitle: "Checking for potential threats.",
    loading: true,
    color: "#2563EB",
  },

  slow: {
    title: "Still checking...",
    subtitle: "This may take a little longer.",
    loading: true,
    color: "#2563EB",
  },

  completed: {
    title: "Scan completed",
    subtitle: "Your security check is complete.",
    icon: "checkmark-circle-outline",
    color: "#16A34A",
  },

  error: {
    title: "Check unsuccessful",
    subtitle: "Please try checking the link again.",
    icon: "alert-circle-outline",
    color: "#D97706",
  },
};

export default function ProtectionBanner({
  scanState = "idle",
}) {
  const state = SCAN_STATES[scanState] ?? SCAN_STATES.idle;

  return (
    <View style={styles.protectedCard}>
      {/* Dynamic scan indicator */}

      <View style={styles.protectedIconContainer}>
        {state.loading ? (
          <ActivityIndicator
            size="small"
            color={state.color}
          />
        ) : (
          <Ionicons
            name={state.icon}
            size={22}
            color={state.color}
          />
        )}
      </View>

      {/* Scan status information */}

      <View style={styles.protectedTextContainer}>
        <Text
          style={[
            styles.protectedTitle,
            { color: state.color },
          ]}
        >
          {state.title}
        </Text>

        <Text style={styles.protectedSubtitle}>
          {state.subtitle}
        </Text>
      </View>
    </View>
  );
}