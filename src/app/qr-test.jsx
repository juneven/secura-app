import { Alert, StyleSheet } from "react-native";

import { useRouter } from "expo-router";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import QRScannerScreen from "../screens/QRScannerScreen";

export default function QRTestScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <QRScannerScreen
        onBack={() => router.back()}
        onScan={() => {
          Alert.alert(
            "Test Successful",
            "A supported URL was detected."
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
});