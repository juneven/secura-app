import { Ionicons } from "@expo/vector-icons";
import { Alert, Platform, ScrollView, Switch, TouchableOpacity, View } from "react-native";
import Text from "@/components/AppText";
import { sendTestAlert } from "@/services/alerts";
import { setSetting, useSettings } from "@/services/settings";
import styles from "./userDetailStyles";

const OPTIONS = [
  {
    value: "dangerous",
    title: "Dangerous links only",
    subtitle: "Send a notification only when a link looks dangerous",
  },
  {
    value: "all",
    title: "All scan results",
    subtitle: "Send a notification for every link you check, safe or dangerous",
  },
];

export default function NotificationSettingsPanel({ onClose }) {
  const { alertType, alertNotif, alertSound, alertVibrate } = useSettings();

  const handleTest = async () => {
    const { granted, sent } = await sendTestAlert();
    const msg = !granted
      ? "Notification permission is not granted. Allow notifications for Secura in your device settings."
      : sent
        ? "A test alert was sent. If you saw nothing, check the system notification settings for Secura."
        : "The test alert could not be sent. Check the Metro terminal for [alerts] messages.";

    Platform.OS === "web" ? alert(msg) : Alert.alert("Test alert", msg);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={22} color="#4E8DF8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alert type</Text>
        <View style={styles.card}>
          {OPTIONS.map((option, index) => (
            <View key={option.value}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <TouchableOpacity
                style={styles.row}
                activeOpacity={0.8}
                onPress={() => setSetting("alertType", option.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected: alertType === option.value }}
              >
                <View style={styles.rowText}>
                  <Text style={styles.label}>{option.title}</Text>
                  <Text style={styles.value}>{option.subtitle}</Text>
                </View>
                <View style={[styles.optionRadio, alertType === option.value && styles.optionRadioActive]}>
                  {alertType === option.value ? <View style={styles.optionRadioDot} /> : null}
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sound and vibration</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Alert sound</Text>
              <Text style={styles.value}>Play a sound when a dangerous link is found</Text>
            </View>
            <Switch
              value={alertSound}
              onValueChange={(value) => setSetting("alertSound", value)}
              trackColor={{ false: "#D3DEF3", true: "#4E8DF8" }}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Vibration</Text>
              <Text style={styles.value}>Vibrate when a dangerous link is found</Text>
            </View>
            <Switch
              value={alertVibrate}
              onValueChange={(value) => setSetting("alertVibrate", value)}
              trackColor={{ false: "#D3DEF3", true: "#4E8DF8" }}
            />
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row} activeOpacity={0.8} onPress={handleTest}>
            <View style={styles.rowText}>
              <Text style={styles.label}>Send test alert</Text>
              <Text style={styles.value}>Try the sound and vibration now</Text>
            </View>
            <Ionicons name="play-circle-outline" size={22} color="#4E8DF8" />
          </TouchableOpacity>
        </View>
        <Text style={styles.panelNote}>
          {alertNotif
            ? "This applies to system notifications. Sound and vibration are used for dangerous links only. Warnings inside the app are always shown."
            : "Alert Notifications is off, so no system notifications are sent. Turn it on in Settings. Warnings inside the app are always shown."}
        </Text>
      </View>
    </ScrollView>
  );
}
