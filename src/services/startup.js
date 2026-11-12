import { NETWORK_CONFIG } from "@/config/network";

import { probe, setConnectivityReport } from "@/services/connectivity";

// Uji internet dan server;
// selesai seketika jika URL pemeriksaan tidak diatur
export async function runStartup(signal) {
  const { internetProbeUrl, apiHealthUrl, apiHealthHeaders, probeTimeoutMs } = NETWORK_CONFIG;

  // Jalankan pemeriksaan internet dan server secara paralel
  const [internet, server] = await Promise.all([probe(internetProbeUrl, probeTimeoutMs, signal), probe(apiHealthUrl, probeTimeoutMs, signal, apiHealthHeaders)]);

  // Abaikan hasil jika startup dibatalkan
  if (signal.aborted) {
    return { status: "cancelled" };
  }

  // Simpan hasil pemeriksaan konektivitas
  const report = {
    internet,
    server,
    checkedAt: Date.now(),
  };

  setConnectivityReport(report);

  // Server dapat dijangkau
  if (server.state === "reachable") {
    if (server.ok) {
      return { status: "ready" };
    }

    return {
      status: "blocked",
      message: `Server SECURA merespons dengan error ` + `(HTTP ${server.httpStatus}).`,
    };
  }

  // Server tidak dapat dijangkau
  if (server.state === "unreachable") {
    if (internet.state === "unreachable") {
      return {
        status: "blocked",
        message: "Tidak ada akses internet.",
      };
    }

    if (internet.state === "reachable") {
      return {
        status: "blocked",
        message: "Internet tersedia, tetapi server SECURA tidak dapat dijangkau.",
      };
    }

    return {
      status: "blocked",
      message: "Server SECURA tidak dapat dijangkau (penyebabnya belum bisa dipastikan).",
    };
  }

  // Server belum diatur: hanya internet yang dinilai
  if (internet.state === "unreachable") {
    return {
      status: "blocked",
      message: "Tidak ada akses internet.",
    };
  }

  return { status: "ready" };
}