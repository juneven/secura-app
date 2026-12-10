import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import { useSettings } from "@/services/settings";
import styles from "./userDetailStyles";

export default function NotificationSettingsSection({ onOpen }) {
  const { alertType } = useSettings();

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notifications</Text>
      <View style={styles.card}>
        <TouchableOpacity style={styles.row} activeOpacity={0.8} onPress={onOpen}>
          <View style={styles.iconBox}>
            <Ionicons name="notifications-outline" size={18} color="#4E8DF8" />
          </View>
          <View style={styles.rowText}>
            <Text style={styles.label}>Notifications Settings</Text>
            <Text style={styles.value}>
              {alertType === "all" ? "Alert for all scan results" : "Alert for dangerous links only"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#4E8DF8" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
