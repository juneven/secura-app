// Backend lama: HTTPS wajib, HTTP hanya saat development
const raw = (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

const isAllowed = raw.startsWith("https://") || (__DEV__ && raw.startsWith("http://"));

export const API_BASE_URL = raw && isAllowed ? raw : null;

export const API_CONFIG_PROBLEM = raw && !isAllowed ? "EXPO_PUBLIC_API_URL harus diawali https://" : null;

export const API_TIMEOUT_MS = 10000;

// Endpoint backend lama
export const ENDPOINTS = {
  health: "/health",
  register: "/auth/register",
  verifyEmail: "/auth/verify-email",
  resendVerification: "/auth/resend-verification",
  login: "/auth/login",
  forgotPassword: "/auth/forgot-password",
  verifyResetCode: "/auth/verify-reset-code",
  resetPassword: "/auth/reset-password",
  socialStart: (provider) => `/auth/${provider}/start`,
  socialExchange: "/auth/social/exchange",
};

// Supabase Auth: hanya publishable key yang boleh ada di app
const supaUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");

const supaKey = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();

// Memeriksa konfigurasi Supabase Auth
function findAuthProblem() {
  if (!supaUrl || !supaKey) {
    return "Supabase belum dikonfigurasi: isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local, lalu jalankan npx expo start -c.";
  }

  if (!supaUrl.startsWith("https://")) {
    return "EXPO_PUBLIC_SUPABASE_URL harus diawali https://";
  }

  // Mendeteksi URL dashboard Supabase yang salah
  const parts = supaUrl.match(/^https:\/\/([^/]+)(\/.*)?$/i);

  const host = parts?.[1] ?? "";
  const path = parts?.[2] ?? "";

  if (/^(www\.|app\.)?supabase\.com$/i.test(host)) {
    return "EXPO_PUBLIC_SUPABASE_URL salah: itu alamat dashboard. Pakai Project URL berbentuk https://xxxx.supabase.co";
  }

  if (path) {
    return "EXPO_PUBLIC_SUPABASE_URL harus berhenti di .supabase.co, tanpa /path apa pun di belakangnya.";
  }

  if (supaKey.startsWith("sb_secret_")) {
    return "Jangan pakai secret key di aplikasi. Pakai Publishable key (sb_publishable_...).";
  }

  return null;
}

// Status konfigurasi autentikasi
export const AUTH_CONFIG_PROBLEM = findAuthProblem();

export const AUTH_CONFIGURED = AUTH_CONFIG_PROBLEM === null;

export const AUTH_BASE_URL = AUTH_CONFIGURED ? `${supaUrl}/auth/v1` : null;

export const AUTH_API_KEY = AUTH_CONFIGURED ? supaKey : null;

// Secura Hybrid Detection Backend
const analysisBaseUrl = (
  process.env.EXPO_PUBLIC_SECURA_API_URL ?? ""
).trim().replace(/\/+$/, "");

const analysisDevelopmentKey = (
  process.env.EXPO_PUBLIC_SECURA_DEV_API_KEY ?? ""
).trim();

export const ANALYSIS_BASE_URL = analysisBaseUrl;

export const ANALYSIS_DEV_KEY = analysisDevelopmentKey;

export const ANALYSIS_TIMEOUT_MS = 20000;

export const ANALYSIS_ENDPOINTS = {
  health: "/health",
  analyze: "/api/v1/analyze",
};

export const ANALYSIS_CONFIGURED =
  __DEV__ &&
  Boolean(analysisDevelopmentKey) &&
  (
    analysisBaseUrl.startsWith("https://") ||
    analysisBaseUrl.startsWith("http://")
  );