import { useEffect, useRef, useState } from "react";
import { AppState, StyleSheet } from "react-native";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomTabBar from "../components/BottomTabBar";
import HomeScreen, { createScanRecord, notify } from "../screens/HomeScreen";
import { readCopiedLink } from "../services/clipboardScan";
import { handleScanAlert } from "../services/alerts";
import { useSettings } from "../services/settings";
import HistoryScreen from "../screens/HistoryScreen";
import ScanDetailScreen from "../screens/ScanDetailScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import UserDetailScreen from "../screens/settings/UserDetailScreen";

export default function Main() {
  const [currentView, setCurrentView] = useState("home");

  const [history, setHistory] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);

  const settings = useSettings();
  const settingsRef = useRef(settings);
  const lastAutoScanRef = useRef(null);

  const handleAddScan = (record) => {
    if (!settingsRef.current.saveHistory) return;

    setHistory((prev) => [record, ...prev]);
  };

  const handleClearHistory = () => {
    try {
      setHistory([]);
      setSelectedScan(null);
      return true;
    } catch {
      return false;
    }
  };

  const addScanRef = useRef(handleAddScan);

  useEffect(() => {
    settingsRef.current = settings;
    addScanRef.current = handleAddScan;
  });

  useEffect(() => {
    if (!settings.autoScan) return undefined;

    let active = true;

    const checkClipboard = async () => {
      if (AppState.currentState !== "active") return;

      const link = await readCopiedLink();

      if (!active || !link || link === lastAutoScanRef.current) return;

      lastAutoScanRef.current = link;

      const record = createScanRecord(link);

      addScanRef.current(record);

      handleScanAlert(record);

      if (record.status === "avoid") {
        notify(
          "Dangerous link detected",
          `The copied link ${record.hostname} contains words often used in dangerous links. Do not open it. This is only a basic check on your device, not a security verification.`,
        );
      }
    };

    checkClipboard();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkClipboard();
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [settings.autoScan]);

  useEffect(() => {
    if (!settings.autoScan || Platform.OS !== "web" || typeof document === "undefined") return undefined;

    const recheck = () => {
      if (document.hasFocus()) {
        document.dispatchEvent(new Event("visibilitychange"));
      }
    };

    const timer = setInterval(recheck, 1500);

    window.addEventListener("focus", recheck);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", recheck);
    };
  }, [settings.autoScan]);

  const handleOpenScan = (record) => {
    setSelectedScan(record);
    setCurrentView("scan-detail");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {currentView === "home" && (
        <HomeScreen
          history={history}
          onAddScan={handleAddScan}
          onViewAll={() => setCurrentView("history")}
          onOpenScan={handleOpenScan}
        />
      )}

      {currentView === "history" && <HistoryScreen history={history} />}

      {currentView === "scan-detail" && (
        <ScanDetailScreen
          scan={selectedScan}
          onBack={() => setCurrentView("home")}
        />
      )}

      {currentView === "settings" && (
        <SettingsScreen
          historyCount={history.length}
          onClearHistory={handleClearHistory}
          onNavigateToUserDetail={() =>
            setCurrentView("user-detail")
          }
        />
      )}

      {currentView === "user-detail" && (
        <UserDetailScreen
          onBack={() => setCurrentView("settings")}
        />
      )}

      <BottomTabBar
        activeTab={
          currentView === "user-detail"
            ? "settings"
            : currentView === "scan-detail"
            ? "home"
            : currentView
        }
        onTabChange={setCurrentView}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDF2FB",
  },
});