import { Colors } from "@/constants/colors";
import { setProfile } from "@/services/profile";
import { session } from "@/services/session";
import { prefetchAuthSettings, signInWithProvider } from "@/services/socialAuth";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "@/components/AppText";
import FormMessage from "./FormMessage";
import PrimaryButton from "./PrimaryButton";

// Komponen autentikasi menggunakan Google atau Apple
export default function SocialLoginButton({ onAuthenticated, disabled = false}) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(undefined);

  useEffect(() => {
    prefetchAuthSettings();
  }, []);

  // Menjalankan autentikasi sosial
  const run = async (provider) => {
    if (disabled || busy !== null) return;

    setError(undefined);
    setBusy(provider);

    try {
      const result = await signInWithProvider(provider);

      if (result.status === "success") {
        // Simpan access token setelah autentikasi berhasil
        await session.setAccessToken(result.accessToken);

        setProfile({ email: result.email, ...(result.name ? { name: result.name } : {}) });

        // Beri tahu halaman induk bahwa autentikasi berhasil
        onAuthenticated?.();
      } else if (result.status === "error") {
        setError(result.message);
      }

      // Status cancelled:
      // Pengguna membatalkan proses autentikasi.
      // Tidak perlu menampilkan pesan error.
    } catch (err) {
      console.error("Social login error:", err);

      setError(
        "Something went wrong while signing in. Please try again."
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>or</Text>
        <View style={styles.line} />
      </View>

      <FormMessage
        kind="error"
        text={error}
      />

      <PrimaryButton
        title="Continue with Google"
        variant="outline"
        leftIcon={<Ionicons name="logo-google" size={18} color="#4285F4" />}
        loading={busy === "google"}
        disabled={disabled || busy !== null}
        onPress={() => run("google")}
        style={[styles.btn, styles.googleBtn]}
        textStyle={styles.googleText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    marginTop: 20,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },

  or: {
    fontSize: 12,
    color: Colors.textSecondary,
  },

  btn: {
    marginBottom: 12,
  },

  googleBtn: {
    backgroundColor: "#FFFFFF",
    borderColor: "#747775",
    borderWidth: 1,
  },

  googleText: {
    color: "#1F1F1F",
    fontSize: 15,
    fontWeight: "500",
  },
});