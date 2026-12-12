import "@/utils/serverOnline";

import {
  API_BASE_URL,
  AUTH_CONFIG_PROBLEM,
  AUTH_CONFIGURED,
} from "@/config/api";

import { Colors } from "@/constants/colors";
import { useConnectivityReport } from "@/services/connectivity";

import { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  View,
} from "react-native";

import Text from "@/components/AppText";

// Return an error message when the server has a problem.
function serverProblem(server) {
  if (!server) return null;

  if (server.state === "unreachable") {
    return "The SECURA server cannot be reached.";
  }

  if (server.state === "reachable" && !server.ok) {
    return `The SECURA server returned an error (HTTP ${server.httpStatus}).`;
  }

  return null;
}

export default function ConnectivityNotice() {
  // Connectivity state
  const { internet, server } = useConnectivityReport();

  const [browserOffline, setBrowserOffline] = useState(
    Platform.OS === "web" &&
      typeof navigator !== "undefined"
      ? !navigator.onLine
      : false
  );

  // Monitor browser connectivity.
  useEffect(() => {
    if (
      Platform.OS !== "web" ||
      typeof window === "undefined"
    ) {
      return;
    }

    const handleOnline = () => {
      setBrowserOffline(false);
    };

    const handleOffline = () => {
      setBrowserOffline(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Check internet connectivity.
  const offlineMessage =
    browserOffline || internet?.state === "unreachable"
      ? "No internet connection. Check your Wi-Fi or mobile data."
      : null;

  // Check API and authentication configuration.
  const configProblem =
    API_BASE_URL || AUTH_CONFIGURED
      ? null
      : (
          AUTH_CONFIG_PROBLEM ??
          "The SECURA server is not configured."
        );

  // Prioritize offline, configuration, and server errors.
  const message =
    offlineMessage ??
    configProblem ??
    serverProblem(server);

  // Do not display the notice when there is no problem.
  if (!message) return null;

  return (
    <View
      style={[
        styles.wrap,
        offlineMessage && styles.offlineWrap,
      ]}
      accessibilityRole="alert"
    >
      <Text
        style={[
          styles.text,
          offlineMessage && styles.offlineText,
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },

  offlineWrap: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },

  text: {
    fontSize: 12,
    lineHeight: 16,
    color: Colors.textSecondary,
    textAlign: "center",
  },

  offlineText: {
    color: Colors.error,
    fontWeight: "500",
  },
});