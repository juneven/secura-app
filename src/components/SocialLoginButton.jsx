import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import FormMessage from "./FormMessage";
import PrimaryButton from "./PrimaryButton";
import { Colors } from "@/constants/colors";
import { session } from "@/services/session";
import { signInWithProvider } from "@/services/socialAuth";

// Komponen autentikasi menggunakan Google atau Apple
export default function SocialLoginButton({ onAuthenticated }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(undefined);

  // Menjalankan autentikasi sosial
  const run = async (provider) => {
    if (busy !== null) return;

    setError(undefined);
    setBusy(provider);

    try {
      const result = await signInWithProvider(provider);

      if (result.status === "success") {
        // Simpan access token setelah autentikasi berhasil
        await session.setAccessToken(result.accessToken);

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
        "Terjadi kesalahan saat login. Silakan coba lagi."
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
        loading={busy === "google"}
        disabled={busy !== null}
        onPress={() => run("google")}
        style={styles.btn}
      />

      <PrimaryButton
        title="Continue with Apple"
        variant="outline"
        loading={busy === "apple"}
        disabled={busy !== null}
        onPress={() => run("apple")}
        style={styles.btn}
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
    marginBottom: 10,
  },
});