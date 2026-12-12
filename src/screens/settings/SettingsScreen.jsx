import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { Alert, Platform, ScrollView } from "react-native";

import Text from "@/components/AppText";

// Settings components
import ProfileCard from "./settings-components/ProfileCard";
import SecuritySection from "./settings-components/SecuritySection";
import GeneralSection from "./settings-components/GeneralSection";
import AboutSection from "./settings-components/AboutSection";
import LogoutSection from "./user-detail-components/LogoutSection";

import styles from "./settings-components/settingsStyles";

// Services
import {
  getSettings,
  setSetting,
} from "@/services/settings";

import {
  hasClipboardAccess,
  requestWebClipboardAccess,
} from "@/services/clipboardScan";

import {
  hasNotificationPermission,
  requestNotificationPermission,
} from "@/services/alerts";

import { logout } from "@/services/auth";
import { resetProfile } from "@/services/profile";
import { session } from "@/services/session";

// Utilities
import { confirmAction } from "@/utils/confirm";

// Cross-platform alert helper
function notify(title, message) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.alert(message);
    }
  } else {
    Alert.alert(title, message);
  }
}

export default function SettingsScreen({
  onNavigateToUserDetail,
  historyCount = 0,
  onClearHistory,
}) {
  const router = useRouter();

  // ======================================
  // APPLICATION STATE
  // ======================================

  const [loggingOut, setLoggingOut] = useState(false);
  const logoutLockRef = useRef(false);

  // ======================================
  // SETTINGS STATE
  // ======================================

  const [autoScan, setAutoScan] = useState(
    () => getSettings().autoScan
  );

  const [alertNotif, setAlertNotif] = useState(
    () => getSettings().alertNotif
  );

  const [largeText, setLargeText] = useState(
    () => getSettings().largeText
  );

  const [saveHistory, setSaveHistory] = useState(
    () => getSettings().saveHistory
  );

  // ======================================
  // SETTINGS SYNCHRONIZATION
  // ======================================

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

  // ======================================
  // PERMISSION VALIDATION
  // ======================================

  useEffect(() => {
    let active = true;

    hasNotificationPermission()
      .then((granted) => {
        if (active && !granted) {
          setAlertNotif(false);
        }
      })
      .catch(() => {
        if (active) {
          setAlertNotif(false);
        }
      });

    hasClipboardAccess()
      .then((allowed) => {
        if (active && !allowed) {
          setAutoScan(false);
        }
      })
      .catch(() => {
        if (active) {
          setAutoScan(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // ======================================
  // AUTO SCAN SETTINGS
  // ======================================

  const handleAutoScanChange = async (value) => {
    if (!value || Platform.OS !== "web") {
      setAutoScan(value);
      return;
    }

    try {
      const allowed = await requestWebClipboardAccess();

      const hasAccess =
        allowed && (await hasClipboardAccess());

      setAutoScan(hasAccess);

      if (!hasAccess) {
        notify(
          "Permission needed",
          "Clipboard access was not granted. " +
            "Allow clipboard access for this site in your " +
            "browser settings to turn this on. " +
            "Some browsers do not support automatic " +
            "clipboard scanning."
        );
      }
    } catch {
      setAutoScan(false);

      notify(
        "Clipboard unavailable",
        "Unable to access the clipboard. Please try again."
      );
    }
  };

  // ======================================
  // NOTIFICATION SETTINGS
  // ======================================

  const handleAlertNotifChange = async (value) => {
    if (!value) {
      setAlertNotif(false);
      return;
    }

    try {
      const granted =
        await requestNotificationPermission();

      setAlertNotif(granted);

      if (!granted) {
        notify(
          "Permission needed",
          "Notification permission was not granted. " +
            "Allow notifications for Secura in your " +
            "device or browser settings to turn this on."
        );
      }
    } catch {
      setAlertNotif(false);

      notify(
        "Notification unavailable",
        "Unable to request notification permission. " +
          "Please try again."
      );
    }
  };

  // ======================================
  // CLEAR HISTORY
  // ======================================

  const performClearHistory = async () => {
    try {
      const cleared = await onClearHistory?.();

      if (cleared !== true) {
        notify(
          "Error",
          "Failed to clear history. Please try again."
        );

        return;
      }

      notify(
        "Success",
        "All link check history has been cleared."
      );
    } catch {
      notify(
        "Error",
        "Failed to clear history. Please try again."
      );
    }
  };

  const handleClearHistory = () => {
    if (historyCount === 0) {
      notify(
        "Nothing to clear",
        "There is no link check history to clear."
      );

      return;
    }

    confirmAction({
      title: "Clear history",
      message:
        "All saved link checks will be permanently " +
        "deleted. This cannot be undone.",
      confirmText: "Clear",
      destructive: true,
      onConfirm: performClearHistory,
    });
  };

  // ======================================
  // LOGOUT
  // ======================================

  const performLogout = async () => {
    if (logoutLockRef.current) return;

    logoutLockRef.current = true;
    setLoggingOut(true);

    let remoteLogoutFailed = false;

    try {
      await logout(session.getAccessToken());
    } catch {
      remoteLogoutFailed = true;
    }

    try {
      // Clear history from the current application session.
      await onClearHistory?.();

      // Clear local authentication and profile data.
      await session.clear();
      await resetProfile();

      if (remoteLogoutFailed) {
        notify(
          "Logged out locally",
          "Your local session has ended, but the server " +
            "could not confirm the logout request."
        );
      }

      router.replace("/auth/login");
    } catch {
      notify(
        "Logout error",
        "Unable to complete local logout. Please try again."
      );
    } finally {
      logoutLockRef.current = false;
      setLoggingOut(false);
    }
  };

  const handleLogout = () => {
    if (loggingOut || logoutLockRef.current) return;

    confirmAction({
      title: "Log out",
      message: "Are you sure you want to log out of Secura?",
      confirmText: "Log out",
      destructive: true,
      onConfirm: performLogout,
    });
  };

  // ======================================
  // SCREEN RENDERING
  // ======================================

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* User profile */}

      <ProfileCard
        onNavigateToUserDetail={onNavigateToUserDetail}
      />

      <Text style={styles.title}>
        Settings
      </Text>

      {/* Security settings */}

      <SecuritySection
        autoScan={autoScan}
        setAutoScan={handleAutoScanChange}
        alertNotif={alertNotif}
        setAlertNotif={handleAlertNotifChange}
      />

      {/* General settings */}

      <GeneralSection
        largeText={largeText}
        setLargeText={setLargeText}
        saveHistory={saveHistory}
        setSaveHistory={setSaveHistory}
        handleClearHistory={handleClearHistory}
      />

      {/* Application information */}

      <AboutSection />

      {/* Logout */}

      <LogoutSection
        onLogout={handleLogout}
        loading={loggingOut}
      />
    </ScrollView>
  );
}