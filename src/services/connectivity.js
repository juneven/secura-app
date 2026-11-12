import { NETWORK_CONFIG } from "@/config/network";
import { checkReachability } from "@/utils/network";
import { useSyncExternalStore } from "react";

// 'not-configured' dan 'unchecked' bukan berarti online

// Memeriksa konektivitas internet atau server
export async function probe(url, timeoutMs, signal, headers) {
  if (!url) {
    return { state: "not-configured" };
  }

  const r = await checkReachability(url, timeoutMs, signal, headers);

  if (r.reachable) {
    return {
      state: "reachable",
      latencyMs: r.latencyMs,
      httpStatus: r.httpStatus,
      ok: r.ok,
    };
  }

  if (r.reason === "cancelled") {
    return { state: "cancelled" };
  }

  return {
    state: "unreachable",
    reason: r.reason,
  };
}

// Mengubah status konektivitas menjadi pesan teks
export function describeProbe(p, what) {
  switch (p.state) {
    case "not-configured":
      return what === "internet" ? "belum dicek (alamat uji belum diatur)" : "belum dikonfigurasi";

    case "unchecked":
      return "belum dicek";

    case "reachable":
      return p.ok ? `terjangkau (${p.latencyMs} ms)` : `merespons error HTTP ${p.httpStatus} (${p.latencyMs} ms)`;

    case "unreachable":
      return p.reason === "timeout" ? "tidak terjangkau (timeout)" : "tidak terjangkau";

    case "cancelled":
      return "pengecekan dibatalkan";
  }
}

// Menentukan status awal berdasarkan ketersediaan URL
const initial = (url) => (url ? { state: "unchecked" } : { state: "not-configured" });

// Menyimpan laporan konektivitas terakhir
let report = {
  internet: initial(NETWORK_CONFIG.internetProbeUrl),
  server: initial(NETWORK_CONFIG.apiHealthUrl),
  checkedAt: null,
};

// Menyimpan subscriber perubahan laporan
const listeners = new Set();

// Memperbarui laporan konektivitas
export function setConnectivityReport(next) {
  report = next;

  listeners.forEach((listener) => {
    listener();
  });
}

// Hook untuk mengikuti perubahan konektivitas
export function useConnectivityReport() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);

      return () => {
        listeners.delete(cb);
      };
    },
    () => report,
    () => report,
  );
}