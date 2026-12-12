const raw = (process.env.EXPO_PUBLIC_API_URL ?? "")
  .trim()
  .replace(/\/+$/, "");

const isAllowed =
  raw.startsWith("https://") ||
  (__DEV__ && raw.startsWith("http://"));

export const API_BASE_URL =
  raw && isAllowed ? raw : null;

export const API_CONFIG_PROBLEM =
  raw && !isAllowed
    ? "EXPO_PUBLIC_API_URL must start with https://"
    : null;

export const API_TIMEOUT_MS = 10000;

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

const supaUrl = (
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? ""
)
  .trim()
  .replace(/\/+$/, "");

const supaKey = (
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""
).trim();

function findAuthProblem() {
  if (!supaUrl || !supaKey) {
    return "Supabase is not configured: set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local, then run npx expo start -c.";
  }

  if (!supaUrl.startsWith("https://")) {
    return "EXPO_PUBLIC_SUPABASE_URL must start with https://";
  }

  const parts = supaUrl.match(
    /^https:\/\/([^/]+)(\/.*)?$/i
  );

  const host = parts?.[1] ?? "";
  const path = parts?.[2] ?? "";

  if (/^(www\.|app\.)?supabase\.com$/i.test(host)) {
    return "EXPO_PUBLIC_SUPABASE_URL is incorrect: that is the dashboard address. Use the Project URL in the form https://xxxx.supabase.co";
  }

  if (path) {
    return "EXPO_PUBLIC_SUPABASE_URL must end at .supabase.co, without any /path after it.";
  }

  if (supaKey.startsWith("sb_secret_")) {
    return "Do not use a secret key in the app. Use the Publishable key (sb_publishable_...).";
  }

  return null;
}

export const AUTH_CONFIG_PROBLEM = findAuthProblem();

export const AUTH_CONFIGURED =
  AUTH_CONFIG_PROBLEM === null;

export const AUTH_BASE_URL =
  AUTH_CONFIGURED
    ? `${supaUrl}/auth/v1`
    : null;

export const AUTH_API_KEY =
  AUTH_CONFIGURED ? supaKey : null;

export const ANALYSIS_BASE_URL = (
  process.env.EXPO_PUBLIC_SECURA_API_URL ?? ""
)
  .trim()
  .replace(/\/+$/, "");

export const ANALYSIS_DEV_KEY = (
  process.env.EXPO_PUBLIC_SECURA_DEV_API_KEY ?? ""
).trim();

export const ANALYSIS_TIMEOUT_MS = 20000;

export const ANALYSIS_ENDPOINTS = {
  health: "/health",
  analyze: "/api/v1/analyze",
};

export const ANALYSIS_CONFIGURED =
  __DEV__ &&
  Boolean(ANALYSIS_DEV_KEY) &&
  /^https?:\/\//i.test(ANALYSIS_BASE_URL);