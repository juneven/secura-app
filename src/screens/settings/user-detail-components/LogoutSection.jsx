import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import styles from "./userDetailStyles";

export default function LogoutSection({ onLogout, loading = false }) {
  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.logoutButton}
        activeOpacity={0.8}
        onPress={onLogout}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel="Log out"
      >
        {loading ? (
          <ActivityIndicator color="#F05252" />
        ) : (
          <>
            <Ionicons name="log-out-outline" size={20} color="#F05252" />
            <Text style={styles.logoutText}>Log out</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}
