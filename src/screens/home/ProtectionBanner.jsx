import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import styles from "./homeStyles";

export default function ProtectionBanner() {
  return (
    <View style={styles.protectedCard}>
      <View style={styles.protectedIconContainer}>
        <Ionicons name="scan-outline" size={22} color="#2563EB" />
      </View>
      <View style={styles.protectedTextContainer}>
        <Text style={styles.protectedTitle}>Ready to scan</Text>
        <Text style={styles.protectedSubtitle}>
          Check suspicious links anytime.
        </Text>
      </View>
    </View>
  );
}
