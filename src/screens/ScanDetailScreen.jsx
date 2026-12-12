import { Ionicons } from "@expo/vector-icons";
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import Text from "@/components/AppText";

import { formatTimestamp } from "./HomeScreen";
import ShieldBadge from "./history/ShieldBadge";

// ======================================
// STATUS CONFIGURATION
// ======================================

const STATUS_COLOR = {
  avoid: "#DC2626",
  careful: "#B45309",
  safe: "#047857",
};

const THREAT_LABELS = {
  SOCIAL_ENGINEERING: "Social Engineering / Phishing",
  MALWARE: "Malware",
  UNWANTED_SOFTWARE: "Unwanted Software",
  POTENTIALLY_HARMFUL_APPLICATION:
    "Potentially Harmful Application",
};

const SOURCE_LABELS = {
  manual: "Manual Link Check",
  qr: "QR Code Scanner",
  auto: "Automatic Clipboard Scan",
};

const GOOGLE_ADVISORY_URL =
  "https://www.google.com/safebrowsing/";

// ======================================
// SCAN DETAIL SCREEN
// ======================================

export default function ScanDetailScreen({
  scan,
  onBack,
}) {
  if (!scan) return null;

  // Security check information
  const reason =
    scan.message ??
    "Security check information is unavailable.";

  const indicators = Array.isArray(scan.indicators)
    ? scan.indicators
    : [];

  const threatTypes = Array.isArray(scan.threatTypes)
    ? scan.threatTypes
    : [];

  const statusColor =
    STATUS_COLOR[scan.status] ?? "#5B6B86";

  const sourceLabel =
    SOURCE_LABELS[scan.source] ?? "Unknown";

  // Open official Google advisory only.
  const openAdvisory = async () => {
    try {
      await Linking.openURL(GOOGLE_ADVISORY_URL);
    } catch {
      // Keep the result screen available.
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Back navigation */}

      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.6}
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Ionicons
          name="chevron-back"
          size={20}
          color="#2563EB"
        />

        <Text style={styles.backText}>
          Back
        </Text>
      </TouchableOpacity>

      {/* Screen title */}

      <Text style={styles.title}>
        Check result
      </Text>

      {/* Security result card */}

      <View style={styles.card}>

        {/* Security status */}

        <View style={styles.resultRow}>
          <ShieldBadge status={scan.status} />

          <Text
            style={[
              styles.resultLabel,
              { color: statusColor },
            ]}
          >
            {scan.statusLabel}
          </Text>
        </View>

        {/* Hostname */}

        <Text style={styles.fieldLabel}>
          Hostname
        </Text>

        <Text style={styles.fieldValue} selectable>
          {scan.hostname}
        </Text>

        {/* Full URL */}

        <Text style={styles.fieldLabel}>
          Full link
        </Text>

        <Text style={styles.fieldValue} selectable>
          {scan.url}
        </Text>

        {/* Checked time */}

        <Text style={styles.fieldLabel}>
          Checked
        </Text>

        <Text style={styles.fieldValue}>
          {formatTimestamp(scan.checkedAt)}
        </Text>

        {/* Scan source */}

        <Text style={styles.fieldLabel}>
          Scan source
        </Text>

        <Text style={styles.fieldValue}>
          {sourceLabel}
        </Text>

        {/* Detected threats */}

        {threatTypes.length > 0 && (
          <>
            <Text style={styles.fieldLabel}>
              Detected threats
            </Text>

            {threatTypes.map((threat, index) => (
              <Text
                key={`${threat}-${index}`}
                style={[
                  styles.fieldValue,
                  styles.threatText,
                ]}
              >
                {THREAT_LABELS[threat] ??
                  "Potential security threat"}
              </Text>
            ))}
          </>
        )}

        {/* Decision reason */}

        <Text style={styles.fieldLabel}>
          Why
        </Text>

        <Text style={styles.fieldValue}>
          {reason}
        </Text>

        {/* Heuristic risk indicators */}

        {indicators.length > 0 && (
          <>
            <Text style={styles.fieldLabel}>
              Risk indicators
            </Text>

            {indicators.map((indicator, index) => (
              <Text
                key={`${indicator.code}-${index}`}
                style={styles.indicatorText}
              >
                {"• "}
                {indicator.description}
              </Text>
            ))}
          </>
        )}

        {/* Incomplete security checks */}

        {scan.checksComplete === false && (
          <Text style={styles.incompleteNotice}>
            Some security checks could not be
            completed. Please try again before
            opening this link.
          </Text>
        )}

        {/* Threat intelligence attribution */}

        {scan.attribution?.text && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={openAdvisory}
            accessibilityRole="link"
            accessibilityLabel="Advisory provided by Google"
          >
            <Text style={styles.advisoryText}>
              Advisory provided by Google
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* General security notice */}

      <View style={styles.notice}>
        <Ionicons
          name="information-circle-outline"
          size={20}
          color="#1D4ED8"
          style={styles.noticeIcon}
        />

        <View style={styles.noticeTexts}>
          <Text style={styles.noticeTitle}>
            Security notice
          </Text>

          <Text style={styles.noticeBody}>
            This result is based on available threat
            intelligence and URL security checks.
            No detection system can guarantee that
            a link is completely safe. Always use
            caution before opening any link.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// ======================================
// STYLES
// ======================================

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

  threatText: {
    color: "#DC2626",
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