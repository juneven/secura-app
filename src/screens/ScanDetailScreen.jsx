import { Ionicons } from "@expo/vector-icons";
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Text from "@/components/AppText";
import { formatTimestamp } from "./HomeScreen";
import ShieldBadge from "./history/ShieldBadge";

const STATUS_COLOR = {
  avoid: "#DC2626",
  careful: "#B45309",
  safe: "#047857",
};

export default function ScanDetailScreen({ scan, onBack }) {
  if (!scan) return null;

  const matched = scan.matchedKeywords ?? [];
  const reason =
    matched.length > 0
      ? `The link contains: ${matched.join(", ")}.`
      : "None of the words Secura looks for were found in this link.";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.6}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Ionicons name="chevron-back" size={20} color="#2563EB" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Check result</Text>

      <View style={styles.card}>
        <View style={styles.resultRow}>
          <ShieldBadge status={scan.status} />
          <Text
            style={[
              styles.resultLabel,
              { color: STATUS_COLOR[scan.status] ?? STATUS_COLOR.safe },
            ]}
          >
            {scan.statusLabel}
          </Text>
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

        <Text style={styles.fieldLabel}>Why</Text>
        <Text style={[styles.fieldValue, styles.lastField]}>{reason}</Text>
      </View>

      <View style={styles.notice}>
        <Ionicons
          name="information-circle-outline"
          size={20}
          color="#1D4ED8"
          style={styles.noticeIcon}
        />
        <View style={styles.noticeTexts}>
          <Text style={styles.noticeTitle}>Basic local check</Text>
          <Text style={styles.noticeBody}>
            Secura only looked for a few suspicious words in the link, on this
            device. It did not contact any security service, so this result
            does not verify that the link is safe. Stay careful before opening
            any link.
          </Text>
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
});
