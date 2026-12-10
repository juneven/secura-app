import { runRequest } from "@/utils/request";

// Tanpa NetInfo: tidak mengetahui Wi-Fi atau seluler.
// Hasil pemeriksaan hanya berlaku untuk URL tertentu.

// Respons HTTP apa pun, termasuk 404/500,
// berarti server dapat dijangkau.
export async function checkReachability(url, timeoutMs = 5000, signal, headers) {
  const outcome = await runRequest(
    (s) =>
      fetch(url, {
        method: "GET",
        cache: "no-store",
        headers,
        signal: s,
      }),
    {
      timeoutMs,
      slowAfterMs: timeoutMs, // Tidak dipakai
      signal,
    },
  );

  // Server memberikan respons HTTP
  if (outcome.ok) {
    return {
      reachable: true,
      latencyMs: outcome.durationMs,
      httpStatus: outcome.data.status,
      ok: outcome.data.ok,
    };
  }

  // Request sengaja dibatalkan
  if (outcome.cancelled) {
    return {
      reachable: false,
      reason: "cancelled",
    };
  }

  // Request gagal karena timeout atau jaringan
  return {
    reachable: false,
    reason: outcome.error.kind === "timeout" ? "timeout" : "network",
    latencyMs: outcome.durationMs,
  };
}
