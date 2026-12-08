import { Ionicons } from "@expo/vector-icons";
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatTimestamp } from "./HomeScreen";
import ShieldBadge from "./history/ShieldBadge";

const STATUS_COLOR = {
  avoid: "#DC2626",
  careful: "#B45309",
  safe: "#047857",
};

export default function ScanDetailScreen({ scan, onBack }) {
  if (!scan) return null;

  const reason = scan.message ?? "Security check information is unavailable.";

  const indicators = Array.isArray(scan.indicators) ? scan.indicators : [];

  const threatTypes = Array.isArray(scan.threatTypes) ? scan.threatTypes : [];

  const threatLabels = {
    SOCIAL_ENGINEERING: "Social Engineering / Phishing",
    MALWARE: "Malware",
    UNWANTED_SOFTWARE: "Unwanted Software",
    POTENTIALLY_HARMFUL_APPLICATION: "Potentially Harmful Application",
  };

  const openAdvisory = async () => {
    const advisoryUrl = "https://www.google.com/safebrowsing/";

    try {
      await Linking.openURL(advisoryUrl);
    } catch {
      // Keep the result screen available.
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={styles.backButton} activeOpacity={0.6} onPress={onBack} accessibilityRole="button" accessibilityLabel="Back">
        <Ionicons name="chevron-back" size={20} color="#2563EB" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Check result</Text>

      <View style={styles.card}>
        <View style={styles.resultRow}>
          <ShieldBadge status={scan.status} />
          <Text style={[styles.resultLabel, { color: STATUS_COLOR[scan.status] ?? STATUS_COLOR.safe }]}>{scan.statusLabel}</Text>
        </View>

        <Text style={styles.fieldLabel}>Hostname</Text>
        <Text style={styles.fieldValue} selectable>
          {scan.hostname}
        </Text>

        <Text style={styles.fieldLabel}>Full link</Text>
        <Text style={styles.fieldValue} selectable>
          {scan.url}
        </Text>

        <Text style={styles.fieldLabel}>Checked</Text>
        <Text style={styles.fieldValue}>{formatTimestamp(scan.checkedAt)}</Text>

        {threatTypes.length > 0 && (
          <>
            <Text style={styles.fieldLabel}>Detected threats</Text>

            {threatTypes.map((threat, index) => (
              <Text key={`${threat}-${index}`} style={[styles.fieldValue, { color: "#DC2626" }]}>
                {threatLabels[threat] ?? "Potential security threat"}
              </Text>
            ))}
          </>
        )}

        <Text style={styles.fieldLabel}>Why</Text>

        <Text style={styles.fieldValue}>{reason}</Text>

        {indicators.length > 0 && (
          <>
            <Text style={styles.fieldLabel}>Risk indicators</Text>

            {indicators.map((indicator, index) => (
              <Text key={`${indicator.code}-${index}`} style={styles.indicatorText}>
                {"• "}
                {indicator.description}
              </Text>
            ))}
          </>
        )}

        {scan.checksComplete === false && <Text style={styles.incompleteNotice}>Some security checks could not be completed. Please try again before opening this link.</Text>}

        {scan.attribution?.text && (
          <TouchableOpacity activeOpacity={0.7} onPress={openAdvisory} accessibilityRole="link">
            <Text style={styles.advisoryText}>Advisory provided by Google</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.notice}>
        <Ionicons name="information-circle-outline" size={20} color="#1D4ED8" style={styles.noticeIcon} />

        <View style={styles.noticeTexts}>
          <Text style={styles.noticeTitle}>Security notice</Text>

          <Text style={styles.noticeBody}>This result is based on available threat intelligence and URL security checks. No detection system can guarantee that a link is completely safe. Always use caution before opening any link.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDF2FB",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 110,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingRight: 12,
    marginBottom: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2563EB",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F1B33",
    marginBottom: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E6EDF8",
    padding: 16,
    marginBottom: 14,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  resultLabel: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#5B6B86",
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0F1B33",
    marginBottom: 12,
  },
  lastField: {
    marginBottom: 0,
  },
  notice: {
    flexDirection: "row",
    backgroundColor: "#D6E6FE",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#C3DAFB",
    padding: 14,
  },
  noticeIcon: {
    marginRight: 10,
    marginTop: 1,
  },
  noticeTexts: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F1B33",
    marginBottom: 2,
  },
  noticeBody: {
    fontSize: 13,
    fontWeight: "400",
    color: "#33445F",
    lineHeight: 19,
  },
  indicatorText: {
    fontSize: 13,
    fontWeight: "400",
    color: "#33445F",
    lineHeight: 19,
    marginBottom: 6,
  },

  incompleteNotice: {
    fontSize: 13,
    fontWeight: "500",
    color: "#B45309",
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 8,
  },

  advisoryText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#2563EB",
    textDecorationLine: "underline",
    marginTop: 10,
  },
});
