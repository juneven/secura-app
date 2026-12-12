// Timeout ditegakkan menggunakan Promise.race()

// Error ketika server mengembalikan HTTP non-2xx
export class HttpError extends Error {
  constructor(status) {
    super(`HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
  }
}

// Error ketika koneksi jaringan gagal
export class NetworkError extends Error {
  constructor() {
    super("Network request failed");
    this.name = "NetworkError";
  }
}

// HTTP non-2xx menghasilkan HttpError.
// Kegagalan jaringan menghasilkan NetworkError.
export async function fetchJson(url, signal) {
  let res;

  try {
    res = await fetch(url, { signal });
  } catch (e) {
    // Jika request dibatalkan, klasifikasi dilakukan runRequest
    if (signal.aborted) throw e;

    throw new NetworkError();
  }

  if (!res.ok) {
    throw new HttpError(res.status);
  }

  return await res.json();
}

// Mengubah exception menjadi error terstruktur
function classify(e, timedOut) {
  if (timedOut) {
    return {
      kind: "timeout",
      message: "The request took too long. Please try again.",
    };
  }

  if (e instanceof HttpError) {
    return {
      kind: "http",
      status: e.status,
      message: `The server returned an error (HTTP ${e.status}).`,
    };
  }

  if (e instanceof NetworkError) {
    return {
      kind: "network",
      message: "Cannot connect to the server. Check your internet connection.",
    };
  }

  return {
    kind: "unknown",
    message: "An unexpected error occurred.",
  };
}

// Menjalankan request dengan timeout dan pembatalan
export async function runRequest(fn, { timeoutMs, slowAfterMs = 3000, onSlow, signal }) {
  // Request sudah dibatalkan sebelum dimulai
  if (signal?.aborted) {
    return {
      ok: false,
      cancelled: true,
    };
  }

  const controller = new AbortController();

  let timedOut = false;
  let cancelled = false;

  let rejectRace = () => {};

  const race = new Promise((_, reject) => {
    rejectRace = reject;
  });

  // Mencegah unhandled rejection
  race.catch(() => {});

  // Menangani pembatalan eksternal
  const onExternalAbort = () => {
    cancelled = true;
    controller.abort();
    rejectRace(new Error("cancelled"));
  };

  signal?.addEventListener("abort", onExternalAbort);

  const startedAt = Date.now();

  // Timer timeout
  const timeoutTimer = setTimeout(() => {
    timedOut = true;
    controller.abort();
    rejectRace(new Error("timeout"));
  }, timeoutMs);

  // Timer untuk status request lambat
  const slowTimer = onSlow ? setTimeout(onSlow, slowAfterMs) : undefined;

  try {
    // Menjalankan request
    const work = Promise.resolve().then(() => fn(controller.signal));

    // Abaikan rejection terlambat
    work.catch(() => {});

    // Request selesai atau timer lebih dahulu
    const data = await Promise.race([work, race]);

    return {
      ok: true,
      data,
      durationMs: Date.now() - startedAt,
    };
  } catch (e) {
    if (cancelled) {
      return {
        ok: false,
        cancelled: true,
      };
    }

    return {
      ok: false,
      cancelled: false,
      error: classify(e, timedOut),
      durationMs: Date.now() - startedAt,
    };
  } finally {
    // Membersihkan timer dan event listener
    clearTimeout(timeoutTimer);

    if (slowTimer) {
      clearTimeout(slowTimer);
    }

    signal?.removeEventListener("abort", onExternalAbort);
  }
}