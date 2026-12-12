import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Components
import BottomTabBar from "../components/BottomTabBar";

// Screens
import HomeScreen, {
  createScanRecord,
  notify,
} from "../screens/HomeScreen";
import HistoryScreen from "../screens/HistoryScreen";
import QRScannerScreen from "../screens/QRScannerScreen";
import ScanDetailScreen from "../screens/ScanDetailScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import UserDetailScreen from "../screens/settings/UserDetailScreen";

// Services
import { readCopiedLink } from "../services/clipboardScan";
import { handleScanAlert } from "../services/alerts";
import { useSettings } from "../services/settings";
import { analyzeLink } from "../services/linkAnalysisService";

export default function Main() {
  const [currentView, setCurrentView] = useState("home");
  const [previousView, setPreviousView] = useState("home");

  const [history, setHistory] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);

  const [qrScanCompleted, setQrScanCompleted] = useState(false);

  const settings = useSettings();

  const settingsRef = useRef(settings);
  const lastAutoScanRef = useRef(null);
  const autoScanRequestRef = useRef(null);

  const handleAddScan = (record) => {
    if (!record) return;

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

  const handleOpenQRScanner = () => {
    setQrScanCompleted(false);
    setCurrentView("qr-scanner");
  };

  const handleQRScanComplete = (record) => {
    if (!record) return;

    handleAddScan(record);

    setQrScanCompleted(true);
    setCurrentView("home");
  };

  const handleBackFromQR = () => {
    setQrScanCompleted(false);
    setCurrentView("home");
  };

  const handleConsumeQRCompletion = () => {
    setQrScanCompleted(false);
  };

  const handleOpenScan = (record) => {
    if (!record) return;

    setPreviousView(
      currentView === "history" ? "history" : "home"
    );

    setSelectedScan(record);
    setCurrentView("scan-detail");
  };

  const handleBackFromScan = () => {
    setCurrentView(previousView);
    setSelectedScan(null);
  };

  const confirmAutoScan = () => {
    const message =
      "A copied link was detected. Checking it will send " +
      "the URL to Secura and its threat intelligence provider. " +
      "Do not submit private or sensitive links.";

    if (Platform.OS === "web") {
      if (typeof window === "undefined") {
        return Promise.resolve(false);
      }

      return Promise.resolve(window.confirm(message));
    }

    return new Promise((resolve) => {
      Alert.alert(
        "Copied Link Detected",
        message,
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => resolve(false),
          },
          {
            text: "Check Link",
            onPress: () => resolve(true),
          },
        ],
        {
          cancelable: true,
          onDismiss: () => resolve(false),
        }
      );
    });
  };

  useEffect(() => {
    if (!settings.autoScan) return undefined;

    let active = true;
    let checking = false;
    let controller = null;

    const checkClipboard = async () => {
      if (
        !active ||
        checking ||
        !settingsRef.current.autoScan ||
        AppState.currentState !== "active" ||
        autoScanRequestRef.current
      ) {
        return;
      }

      checking = true;

      try {
        const link = await readCopiedLink();

        if (
          !active ||
          !settingsRef.current.autoScan ||
          typeof link !== "string" ||
          !link.trim() ||
          link === lastAutoScanRef.current ||
          autoScanRequestRef.current
        ) {
          return;
        }

        lastAutoScanRef.current = link;

        controller = new AbortController();

        autoScanRequestRef.current = controller;

        const confirmed = await confirmAutoScan();

        if (
          !confirmed ||
          !active ||
          controller.signal.aborted ||
          !settingsRef.current.autoScan
        ) {
          return;
        }

        // Analyze URL using Hybrid Detection Backend.

        const result = await analyzeLink(link, {
          signal: controller.signal,
        });

        if (
          !active ||
          controller.signal.aborted ||
          !settingsRef.current.autoScan ||
          !result
        ) {
          return;
        }

        // Create standardized scan record.

        const record = createScanRecord(
          link,
          result,
          "auto"
        );

        // Save according to Save History setting.

        addScanRef.current(record);

        // Display scan notification.

        handleScanAlert(record);

      } catch (error) {
        if (
          !active ||
          controller?.signal.aborted
        ) {
          return;
        }

        notify(
          "Auto Scan Failed",
          "Unable to complete the copied link security check."
        );

      } finally {
        if (autoScanRequestRef.current === controller) {
          autoScanRequestRef.current = null;
        }

        checking = false;
      }
    };

    // Initial clipboard check.

    checkClipboard();

    // Check clipboard when application becomes active.

    const subscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          checkClipboard();
        }
      }
    );

    // Additional listeners for Expo Web.

    const isWeb =
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      typeof document !== "undefined";

    const handleWebFocus = () => {
      if (document.hasFocus()) {
        checkClipboard();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkClipboard();
      }
    };

    if (isWeb) {
      window.addEventListener(
        "focus",
        handleWebFocus
      );

      document.addEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    }

    // Cleanup listeners and active requests.

    return () => {
      active = false;

      controller?.abort();

      if (autoScanRequestRef.current === controller) {
        autoScanRequestRef.current = null;
      }

      subscription.remove();

      if (isWeb) {
        window.removeEventListener(
          "focus",
          handleWebFocus
        );

        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange
        );
      }
    };
  }, [settings.autoScan]);

  // ======================================
  // BOTTOM TAB NAVIGATION
  // ======================================

  const activeTab =
    currentView === "user-detail"
      ? "settings"
      : currentView === "scan-detail"
      ? previousView
      : currentView;

  // ======================================
  // SCREEN RENDERING
  // ======================================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        style={
          currentView === "qr-scanner"
            ? "light"
            : "dark"
        }
      />

      {/* Home Screen */}

      {currentView === "home" && (
        <HomeScreen
          history={history}
          onAddScan={handleAddScan}
          onViewAll={() => setCurrentView("history")}
          onOpenScan={handleOpenScan}
          onOpenQRScanner={handleOpenQRScanner}
          qrScanCompleted={qrScanCompleted}
          onConsumeQRCompletion={handleConsumeQRCompletion}
        />
      )}

      {/* QR Scanner Screen */}

      {currentView === "qr-scanner" && (
        <QRScannerScreen
          onBack={handleBackFromQR}
          onScanComplete={handleQRScanComplete}
        />
      )}

      {/* History Screen */}

      {currentView === "history" && (
        <HistoryScreen
          history={history}
          onOpenScan={handleOpenScan}
        />
      )}

      {/* Scan Detail Screen */}

      {currentView === "scan-detail" && (
        <ScanDetailScreen
          scan={selectedScan}
          onBack={handleBackFromScan}
        />
      )}

      {/* Settings Screen */}

      {currentView === "settings" && (
        <SettingsScreen
          historyCount={history.length}
          onClearHistory={handleClearHistory}
          onNavigateToUserDetail={() =>
            setCurrentView("user-detail")
          }
        />
      )}

      {/* User Detail Screen */}

      {currentView === "user-detail" && (
        <UserDetailScreen
          onBack={() => setCurrentView("settings")}
        />
      )}

      {/* Bottom Navigation */}

      {currentView !== "qr-scanner" && (
        <BottomTabBar
          activeTab={activeTab}
          onTabChange={setCurrentView}
        />
      )}
    </SafeAreaView>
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
});