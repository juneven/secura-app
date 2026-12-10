import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, Platform, ScrollView } from "react-native";
import Text from "@/components/AppText";

import ProfileCard from "./settings-components/ProfileCard";
import SecuritySection from "./settings-components/SecuritySection";
import GeneralSection from "./settings-components/GeneralSection";
import AboutSection from "./settings-components/AboutSection";
import LogoutSection from "./user-detail-components/LogoutSection";
import styles from "./settings-components/settingsStyles";
import { getSettings, setSetting } from "@/services/settings";
import { hasClipboardAccess, requestWebClipboardAccess } from "@/services/clipboardScan";
import { hasNotificationPermission, requestNotificationPermission } from "@/services/alerts";
import { logout } from "@/services/auth";
import { resetProfile } from "@/services/profile";
import { session } from "@/services/session";
import { confirmAction } from "@/utils/confirm";

export default function SettingsScreen({ onNavigateToUserDetail, historyCount = 0, onClearHistory }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [autoScan, setAutoScan] = useState(getSettings().autoScan);
  const [alertNotif, setAlertNotif] = useState(getSettings().alertNotif);
  const [largeText, setLargeText] = useState(getSettings().largeText);
  const [saveHistory, setSaveHistory] = useState(getSettings().saveHistory);

  useEffect(() => {
    setSetting("autoScan", autoScan);
  }, [autoScan]);

  useEffect(() => {
    setSetting("alertNotif", alertNotif);
  }, [alertNotif]);

  useEffect(() => {
    setSetting("largeText", largeText);
  }, [largeText]);

  useEffect(() => {
    setSetting("saveHistory", saveHistory);
  }, [saveHistory]);

  useEffect(() => {
    let active = true;

    hasNotificationPermission().then((granted) => {
      if (active && !granted) {
        setAlertNotif(false);
      }
    });

    hasClipboardAccess().then((allowed) => {
      if (active && !allowed) {
        setAutoScan(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const handleAutoScanChange = async (value) => {
    if (!value || Platform.OS !== "web") {
      setAutoScan(value);
      return;
    }

    const allowed = await requestWebClipboardAccess();

    setAutoScan(allowed && (await hasClipboardAccess()));

    if (!allowed) {
      const blocked = "Clipboard access was not granted. Allow clipboard access for this site in your browser settings to turn this on. Some browsers do not support automatic clipboard scanning.";
      alert(blocked);
    }
  };

  const handleAlertNotifChange = async (value) => {
    if (!value) {
      setAlertNotif(false);
      return;
    }

    const granted = await requestNotificationPermission();

    setAlertNotif(granted);

    if (!granted) {
      const denied = "Notification permission was not granted. Allow notifications for Secura in your device or browser settings to turn this on.";
      if (Platform.OS === "web") {
        alert(denied);
      } else {
        Alert.alert("Permission needed", denied);
      }
    }
  };

  const performLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout(session.getAccessToken());
    } finally {
      session.clear();
      resetProfile();
      setLoggingOut(false);
      router.replace("/auth/login");
    }
  };

  const handleLogout = () => {
    confirmAction({
      title: "Log out",
      message: "Are you sure you want to log out of Secura?",
      confirmText: "Log out",
      destructive: true,
      onConfirm: performLogout,
    });
  };

  const performClearHistory = () => {
    const cleared = onClearHistory?.();

    if (cleared === false) {
      const failed = "Failed to clear history. Please try again.";
      if (Platform.OS === "web") {
        alert(failed);
      } else {
        Alert.alert("Error", failed);
      }
      return;
    }

    const msg = "All link check history has been cleared.";
    Platform.OS === "web" ? alert(msg) : Alert.alert("Success", msg);
  };

  const handleClearHistory = () => {
    if (historyCount === 0) {
      const empty = "There is no link check history to clear.";
      if (Platform.OS === "web") {
        alert(empty);
      } else {
        Alert.alert("Nothing to clear", empty);
      }
      return;
    }

    confirmAction({
      title: "Clear history",
      message: "All saved link checks will be permanently deleted. This cannot be undone.",
      confirmText: "Clear",
      destructive: true,
      onConfirm: performClearHistory,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileCard onNavigateToUserDetail={onNavigateToUserDetail} />

      <Text style={styles.title}>Settings</Text>

      <SecuritySection
        autoScan={autoScan}
        setAutoScan={handleAutoScanChange}
        alertNotif={alertNotif}
        setAlertNotif={handleAlertNotifChange}
      />

      <GeneralSection
        largeText={largeText}
        setLargeText={setLargeText}
        saveHistory={saveHistory}
        setSaveHistory={setSaveHistory}
        handleClearHistory={handleClearHistory}
      />

      <AboutSection />

      <LogoutSection onLogout={handleLogout} loading={loggingOut} />
    </ScrollView>
  );
}