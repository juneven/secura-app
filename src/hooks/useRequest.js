import { useCallback, useEffect, useRef, useState } from "react";

import { runRequest } from "@/utils/request";

// Re-export fungsi fetchJson untuk kompatibilitas import lama
export { fetchJson } from "@/utils/request";

/**
 * Hook request:
 * loading -> slow -> success/error
 *
 * Fitur:
 * - Retry
 * - Pembatalan request saat unmount
 * - Pengukuran waktu respons
 * - Tanpa library tambahan
 */
export function useRequest(fn, opts = {}) {
  const { auto = true } = opts;

  // Request State
  const [status, setStatus] = useState(auto ? "loading" : "idle");

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [durationMs, setDurationMs] = useState(null);

  // Menyimpan fungsi dan opsi terbaru
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const optsRef = useRef(opts);
  optsRef.current = opts;

  // Identifikasi request dan controller pembatalan
  const idRef = useRef(0);
  const abortRef = useRef(null);

  // Menjalankan request
  const run = useCallback(async () => {
    // Batalkan request sebelumnya
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    const id = ++idRef.current;

    setStatus("loading");
    setError(null);

    const outcome = await runRequest(fnRef.current, {
      timeoutMs: optsRef.current.timeoutMs ?? 10000,
      slowAfterMs: optsRef.current.slowAfterMs ?? 3000,
      signal: controller.signal,

      onSlow: () => {
        if (id === idRef.current) {
          setStatus((previous) => (previous === "loading" ? "slow" : previous));
        }
      },
    });

    // Abaikan hasil request lama atau setelah unmount
    if (id !== idRef.current) return;

    if (!outcome.ok) {
      if (outcome.cancelled) return;

      setError(outcome.error);
      setDurationMs(outcome.durationMs);
      setStatus("error");
      return;
    }

    setData(outcome.data);
    setDurationMs(outcome.durationMs);
    setStatus("success");
  }, []);

  // Jalankan request otomatis jika auto = true
  useEffect(() => {
    if (auto) {
      void run();
    }

    return () => {
      // Hindari update state dari request lama
      idRef.current++;

      // Batalkan request saat unmount
      abortRef.current?.abort();
    };
  }, [auto, run]);

  return {
    status,
    data,
    error,
    durationMs,
    retry: run,
    isLoading: status === "loading" || status === "slow",
  };
}
