import { useState } from "react";
import { StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

import BottomTabBar from "../components/BottomTabBar";
import HomeScreen from "../screens/HomeScreen";
import HistoryScreen from "../screens/HistoryScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import UserDetailScreen from "../screens/settings/UserDetailScreen";

export default function Main() {
  const [currentView, setCurrentView] = useState("home");

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {currentView === "home" && <HomeScreen />}

      {currentView === "history" && <HistoryScreen />}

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