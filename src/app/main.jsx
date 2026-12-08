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

  const [previousView, setPreviousView] = useState("home");

  const [history, setHistory] = useState([]);

  const [selectedScan, setSelectedScan] = useState(null);

  // Add new scan to the shared history.

  const handleAddScan = (record) => {
    setHistory((prev) => [record, ...prev]);
  };

  // Open scan detail from Home or History.

  const handleOpenScan = (record) => {
    if (!record) return;

    setPreviousView(
      currentView === "history" ? "history" : "home"
    );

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
        />
      )}

      {currentView === "history" && (
        <HistoryScreen
          history={history}
          onOpenScan={handleOpenScan}
        />
      )}

      {currentView === "scan-detail" && (
        <ScanDetailScreen
          scan={selectedScan}
          onBack={handleBackFromScan}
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
            ? previousView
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