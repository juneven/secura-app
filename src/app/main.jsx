import { useState } from "react";
import { StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomTabBar from "../components/BottomTabBar";
import HomeScreen from "../screens/HomeScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ScanDetailScreen from "../screens/ScanDetailScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import UserDetailScreen from "../screens/settings/UserDetailScreen";

export default function Main() {
  const [currentView, setCurrentView] = useState("home");

  // Riwayat pengecekan dasar, hanya di memori (hilang saat aplikasi dimulai ulang)
  const [history, setHistory] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);

  const handleAddScan = (record) => {
    setHistory((prev) => [record, ...prev]);
  };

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