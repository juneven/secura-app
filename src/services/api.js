import { API_BASE_URL, API_CONFIG_PROBLEM, API_TIMEOUT_MS, AUTH_API_KEY, AUTH_BASE_URL, AUTH_CONFIG_PROBLEM } from "@/config/api";

import { NetworkError, runRequest } from "@/utils/request";

const CODE_MESSAGES = {
  INVALID_CREDENTIALS: "Incorrect email or password.",
  EMAIL_NOT_VERIFIED: "Email has not been verified.",
  EMAIL_TAKEN: "Email is already registered.",
  CODE_INVALID: "Incorrect code. Check the code in your email again.",
  CODE_EXPIRED: "The code is incorrect or has expired. Check the code, or request a new one.",
  RESET_TOKEN_INVALID: "The password reset session has ended. Start again from Forgot Password.",
  RATE_LIMITED: "Too many attempts. Please try again in a moment.",
  VALIDATION_ERROR: "The submitted data is invalid.",
  WEAK_PASSWORD: "Password is too weak. Use a longer combination of letters and numbers.",
  SAME_PASSWORD: "The new password must be different from the old password.",
  EMAIL_INVALID: "The email address was rejected by the server. Use a real email address that you control.",
  EMAIL_RATE_LIMITED: "Email sending limit reached. The built-in Supabase email service is very limited; wait a few minutes or set up your own SMTP.",
  SIGNUP_DISABLED: "Sign-up is currently disabled on the server.",
  EMAIL_SEND_FAILED: "The server failed to send the email. Check the email settings in Supabase (Authentication > Logs).",
};

function httpMessage(status, code) {
  if (code && CODE_MESSAGES[code]) {
    return CODE_MESSAGES[code];
  }

  if (status === 429) {
    return CODE_MESSAGES.RATE_LIMITED;
  }

  if (status >= 500) {
<<<<<<< HEAD
    return "Server SECURA sedang bermasalah. Coba lagi nanti.";
  }

  return `Permintaan gagal (HTTP ${status}).`;
=======
    return "The SECURA server is having problems. Please try again later.";
  }

  return `Request failed (HTTP ${status}).`;
>>>>>>> remotes/origin/feature/Logout-dll
}

// Memeriksa apakah nilai berupa objek
export function isRecord(v) {
  return typeof v === "object" && v !== null;
}

// Mengirim POST request ke backend lama
// Jangan catat body ke log (bisa berisi password/token)
export async function apiPost(path, payload, signal) {
  if (!API_BASE_URL) {
    return {
      ok: false,
      error: {
        kind: "not-configured",
<<<<<<< HEAD
        message: API_CONFIG_PROBLEM ?? "Server SECURA belum dikonfigurasi (EXPO_PUBLIC_API_URL kosong).",
=======
        message: API_CONFIG_PROBLEM ?? "The SECURA server is not configured (EXPO_PUBLIC_API_URL is empty).",
>>>>>>> remotes/origin/feature/Logout-dll
      },
    };
  }

  const url = `${API_BASE_URL}${path}`;

  const outcome = await runRequest(
    async (s) => {
      let res;

      try {
        res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          signal: s,
        });
      } catch (e) {
        if (s.aborted) throw e;
        throw new NetworkError();
      }

      let body = null;

      try {
        body = await res.json();
      } catch {
        body = null; // Respons bukan JSON
      }

      return {
        status: res.status,
        ok: res.ok,
        body,
      };
    },
    {
      timeoutMs: API_TIMEOUT_MS,
      signal,
    },
  );

  if (!outcome.ok) {
    if (outcome.cancelled) {
      return {
        ok: false,
        error: {
          kind: "cancelled",
          message: "Permintaan dibatalkan.",
        },
      };
    }

    return {
      ok: false,
      error: {
        kind: outcome.error.kind === "timeout" ? "timeout" : "network",
        message: outcome.error.message,
      },
    };
  }

  const { status, ok, body } = outcome.data;

  if (!ok) {
    const code = isRecord(body) && typeof body.code === "string" ? body.code : undefined;

    return {
      ok: false,
      error: {
        kind: "http",
        status,
        code,
        message: httpMessage(status, code),
      },
    };
  }

  return {
    ok: true,
    data: body,
    durationMs: outcome.durationMs,
  };
}

// Kode error Supabase -> kode internal aplikasi
const SUPABASE_CODE_MAP = {
  invalid_credentials: "INVALID_CREDENTIALS",
  email_not_confirmed: "EMAIL_NOT_VERIFIED",
  otp_expired: "CODE_EXPIRED",
  over_email_send_rate_limit: "EMAIL_RATE_LIMITED",
  over_request_rate_limit: "RATE_LIMITED",
  weak_password: "WEAK_PASSWORD",
  same_password: "SAME_PASSWORD",
  user_already_exists: "EMAIL_TAKEN",
  email_exists: "EMAIL_TAKEN",
  email_address_invalid: "EMAIL_INVALID",
  validation_failed: "VALIDATION_ERROR",
  signup_disabled: "SIGNUP_DISABLED",
  bad_jwt: "RESET_TOKEN_INVALID",
  session_expired: "RESET_TOKEN_INVALID",
  session_not_found: "RESET_TOKEN_INVALID",
  no_authorization: "RESET_TOKEN_INVALID",
};

// Mengubah kode error Supabase menjadi kode internal
function supabaseCode(body) {
  if (!isRecord(body)) return undefined;

  const raw = typeof body.error_code === "string" ? body.error_code : undefined;

  if (raw && SUPABASE_CODE_MAP[raw]) {
    return SUPABASE_CODE_MAP[raw];
  }

  // Cadangan untuk respons lama tanpa error_code
  const msg = typeof body.msg === "string" ? body.msg : typeof body.message === "string" ? body.message : "";

  if (/expired or is invalid/i.test(msg)) {
    return "CODE_EXPIRED";
  }

  if (/error sending .*email/i.test(msg)) {
    return "EMAIL_SEND_FAILED";
  }

  return raw ? raw.toUpperCase() : undefined;
}

// Request autentikasi ke Supabase
// Jangan catat body ke log (bisa berisi password/token/kode)
export async function authRequest(method, path, payload, bearer, signal) {
  if (!AUTH_BASE_URL || !AUTH_API_KEY) {
    return {
      ok: false,
      error: {
        kind: "not-configured",
<<<<<<< HEAD
        message: AUTH_CONFIG_PROBLEM ?? "Supabase belum dikonfigurasi.",
=======
        message: AUTH_CONFIG_PROBLEM ?? "Supabase is not configured.",
>>>>>>> remotes/origin/feature/Logout-dll
      },
    };
  }

  const url = `${AUTH_BASE_URL}${path}`;
  const apiKey = AUTH_API_KEY;

  const outcome = await runRequest(
    async (s) => {
      let res;

      try {
        res = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            apikey: apiKey,
            ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
          },
          body: payload === undefined ? undefined : JSON.stringify(payload),
          signal: s,
        });
      } catch (e) {
        if (s.aborted) throw e;
        throw new NetworkError();
      }

      let body = null;

      try {
        body = await res.json();
      } catch {
        body = null; // Respons bukan JSON
      }

      return {
        status: res.status,
        ok: res.ok,
        body,
      };
    },
    {
      timeoutMs: API_TIMEOUT_MS,
      signal,
    },
  );

  if (!outcome.ok) {
    if (outcome.cancelled) {
      return {
        ok: false,
        error: {
          kind: "cancelled",
          message: "Permintaan dibatalkan.",
        },
      };
    }

    return {
      ok: false,
      error: {
        kind: outcome.error.kind === "timeout" ? "timeout" : "network",
        message: outcome.error.message,
      },
    };
  }

  const { status, ok, body } = outcome.data;

  if (!ok) {
    const code = supabaseCode(body);
    let message = httpMessage(status, code);

    // Tampilkan sisa jeda kirim ulang kode
    const rawMsg = isRecord(body) && typeof body.msg === "string" ? body.msg : "";

    const wait = /after (\d+) seconds?/i.exec(rawMsg);

    const retryAfter = wait ? Number(wait[1]) : undefined;

    if (retryAfter !== undefined) {
<<<<<<< HEAD
      message = `Tunggu ${retryAfter} detik sebelum meminta kode lagi.`;
=======
      message = `Wait ${retryAfter} seconds before requesting a code again.`;
>>>>>>> remotes/origin/feature/Logout-dll
    }

    // 404/405: kemungkinan URL salah
    if (status === 404 || status === 405) {
      const host = AUTH_BASE_URL.replace(/^https:\/\//, "").split("/")[0];

<<<<<<< HEAD
      message += ` Periksa EXPO_PUBLIC_SUPABASE_URL (sekarang menuju ${host}).`;
=======
      message += ` Check EXPO_PUBLIC_SUPABASE_URL (currently pointing to ${host}).`;
>>>>>>> remotes/origin/feature/Logout-dll
    }

    return {
      ok: false,
      error: {
        kind: "http",
        status,
        code,
        message,
        retryAfter,
      },
    };
  }

  return {
    ok: true,
    data: body,
    durationMs: outcome.durationMs,
  };
}