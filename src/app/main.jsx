import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import QRScannerScreen from "../screens/QRScannerScreen";
import BottomTabBar from "../components/BottomTabBar";
import HistoryScreen from "../screens/HistoryScreen";
import HomeScreen from "../screens/HomeScreen";
import ScanDetailScreen from "../screens/ScanDetailScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import UserDetailScreen from "../screens/settings/UserDetailScreen";

export default function Main() {
  const [currentView, setCurrentView] = useState("home");

  const [previousView, setPreviousView] = useState("home");

  const [history, setHistory] = useState([]);

  const [selectedScan, setSelectedScan] = useState(null);

  const [qrScanCompleted, setQrScanCompleted] = useState(false);

  const handleAddScan = (record) => {
    setHistory((prev) => [record, ...prev]);
  };

  const handleOpenQRScanner = () => {
    setQrScanCompleted(false);
    setCurrentView("qr-scanner");
  };

  const handleQRScanComplete = (record) => {
    handleAddScan(record);

    setQrScanCompleted(true);

    setCurrentView("home");
  };

  const handleBackFromQR = () => {
    setQrScanCompleted(false);
    setCurrentView("home");
  };

  const handleOpenScan = (record) => {
    if (!record) return;

    setPreviousView(currentView === "history" ? "history" : "home");

    setSelectedScan(record);

    setCurrentView("scan-detail");
  };

  // Return to the previous screen.

  const handleBackFromScan = () => {
    setCurrentView(previousView);

    setSelectedScan(null);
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
          onOpenQRScanner={handleOpenQRScanner}
          qrScanCompleted={qrScanCompleted}
          onConsumeQRCompletion={() => setQrScanCompleted(false)}
        />
      )}

      {currentView === "qr-scanner" && <QRScannerScreen onBack={handleBackFromQR} onScanComplete={handleQRScanComplete} />}

      {currentView === "history" && <HistoryScreen history={history} onOpenScan={handleOpenScan} />}

      {currentView === "scan-detail" && <ScanDetailScreen scan={selectedScan} onBack={handleBackFromScan} />}

      {currentView === "settings" && <SettingsScreen onNavigateToUserDetail={() => setCurrentView("user-detail")} />}

      {currentView === "user-detail" && <UserDetailScreen onBack={() => setCurrentView("settings")} />}

      <BottomTabBar activeTab={currentView === "user-detail" ? "settings" : currentView === "scan-detail" ? previousView : currentView} onTabChange={setCurrentView} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDF2FB",
  },
});
