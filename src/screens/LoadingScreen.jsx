import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import AppIcon, { hasAsset } from "@/components/AppIcon";
import IllustrationPlaceholder from "@/components/IllustrationPlaceholder";
import LoadingIndicator, { IndeterminateBar } from "@/components/LoadingIndicator";

import { NETWORK_CONFIG } from "@/config/network";
import { Colors } from "@/constants/colors";

// Halaman loading setelah pengguna berhasil Login
export default function LoadingScreen({ task, onDone }) {
  // Status tampilan loading
  const [view, setView] = useState({
    kind: "running",
    slow: false,
  });

  // Menyimpan referensi fungsi terbaru
  const taskRef = useRef(task);
  const doneRef = useRef(onDone);

  taskRef.current = task;
  doneRef.current = onDone;

  // Mengelola proses startup
  const runId = useRef(0);
  const abortRef = useRef(null);

  const start = useCallback(async () => {
    // Batalkan proses sebelumnya
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    const id = ++runId.current;

    setView({
      kind: "running",
      slow: false,
    });

    // Menampilkan pesan jika proses terlalu lama
    const slowTimer = setTimeout(() => {
      if (id === runId.current && !controller.signal.aborted) {
        setView((previous) => (previous.kind === "running" ? { kind: "running", slow: true } : previous));
      }
    }, NETWORK_CONFIG.slowAfterMs);

    try {
      // Menjalankan proses startup
      const outcome = await taskRef.current(controller.signal);

      // Abaikan hasil proses lama atau dibatalkan
      if (id !== runId.current || controller.signal.aborted) {
        return;
      }

      if (outcome?.status === "ready") {
        // Startup berhasil, masuk Main App
        doneRef.current();
      } else if (outcome?.status === "blocked") {
        // Startup terhalang masalah tertentu
        setView({
          kind: "blocked",
          message: outcome.message || "Pemeriksaan aplikasi belum berhasil.",
        });
      } else {
        // Respons startup tidak dikenali
        setView({
          kind: "failed",
        });
      }
    } catch (error) {
      // Abaikan error akibat pembatalan
      if (id !== runId.current || controller.signal.aborted) {
        return;
      }

      console.error("Startup error:", error);

      setView({
        kind: "failed",
      });
    } finally {
      clearTimeout(slowTimer);

      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  // Jalankan startup ketika halaman dibuka
  useEffect(() => {
    start();

    return () => {
      // Batalkan request saat halaman ditutup
      runId.current++;
      abortRef.current?.abort();
    };
  }, [start]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Dekorasi background */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.center}>
        <IllustrationPlaceholder name="welcomeHero" size={170} />

        <Text style={styles.title}>{"Welcome To\nSecura!"}</Text>

        {view.kind === "running" ? (
          <>
            <IndeterminateBar tone="light" />

            {view.slow && <Text style={styles.slow}>Pengecekan koneksi lebih lama dari biasanya...</Text>}
          </>
        ) : view.kind === "blocked" ? (
          <LoadingIndicator state="error" tone="light" message={view.message} onRetry={start} />
        ) : (
          <LoadingIndicator state="error" tone="light" message="Gagal memulai aplikasi." onRetry={start} />
        )}
      </View>

      <View style={styles.logoWrap}>{hasAsset("logo") ? <AppIcon name="logo" size={150} /> : <Text style={styles.logoText}>SECURA</Text>}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.primary,
  },

  glowA: {
    position: "absolute",
    top: -100,
    left: -80,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: Colors.secondary,
    opacity: 0.45,
  },

  glowB: {
    position: "absolute",
    bottom: -140,
    right: -100,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: "#5B9BEA",
    opacity: 0.4,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },

  title: {
    marginTop: 24,
    marginBottom: 24,
    fontSize: 30,
    fontWeight: "700",
    color: Colors.white,
    textAlign: "center",
    lineHeight: 38,
  },

  slow: {
    marginTop: 14,
    fontSize: 13,
    color: Colors.white,
    textAlign: "center",
  },

  logoWrap: {
    alignItems: "center",
    paddingBottom: 48,
  },

  logoText: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 4,
  },
});