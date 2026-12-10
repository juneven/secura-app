import { AUTH_BASE_URL, AUTH_CONFIG_PROBLEM } from "@/config/api";
import { Alert } from "react-native";

import { authRequest, isRecord } from "@/services/api";

import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

// Mengubah parameter URL menjadi teks biasa
const decode = (s) => {
  try {
    return decodeURIComponent(s.replace(/\+/g, " "));
  } catch {
    return s;
  }
};

// Membaca parameter query dan fragment URL
// Token OAuth dapat berada pada bagian #fragment
function readParams(url) {
  const out = {};

  const hashAt = url.indexOf("#");

  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url;

  const queryAt = beforeHash.indexOf("?");

  const parts = [queryAt >= 0 ? beforeHash.slice(queryAt + 1) : "", hashAt >= 0 ? url.slice(hashAt + 1) : ""];

  for (const part of parts) {
    for (const pair of part.split("&")) {
      if (!pair) continue;

      const eq = pair.indexOf("=");

      out[decode(eq >= 0 ? pair.slice(0, eq) : pair)] = eq >= 0 ? decode(pair.slice(eq + 1)) : "";
    }
  }

  return out;
}

let cachedSettings = null;

export async function prefetchAuthSettings() {
  if (cachedSettings || !AUTH_BASE_URL) return;

  const res = await authRequest("GET", "/settings");

  if (res.ok) {
    cachedSettings = res;
  }
}

export async function signInWithProvider(provider) {
  if (!AUTH_BASE_URL) {
    return {
      status: "error",
      message: AUTH_CONFIG_PROBLEM ?? "Supabase is not configured.",
    };
  }

  const label = provider === "google" ? "Google" : provider;

  // Periksa apakah provider diaktifkan di Supabase
  const settings = cachedSettings ?? (await authRequest("GET", "/settings"));

  if (settings.ok) {
    cachedSettings = settings;
  }

  if (!settings.ok) {
    return {
      status: "error",
      message: settings.error.message,
    };
  }

  const external = isRecord(settings.data) && isRecord(settings.data.external) ? settings.data.external : null;

  if (external && external[provider] !== true) {
    return {
      status: "error",
      message: `${label} sign-in is not enabled in Supabase ` + `(Authentication > Sign In / Providers > ${label}).`,
    };
  }

  // Membuat URL callback untuk kembali ke aplikasi
  const redirectUrl = Linking.createURL("auth/auth-callback");

  if (__DEV__) {
    console.log("Redirect URL for Supabase:", redirectUrl);
    Alert.alert("Redirect URL", redirectUrl);
  }

  // URL awal autentikasi Supabase
  const startUrl = `${AUTH_BASE_URL}/authorize` + `?provider=${provider}` + `&redirect_to=${encodeURIComponent(redirectUrl)}`;

  try {
    // Membuka halaman login Google atau Apple
    const result = await WebBrowser.openAuthSessionAsync(startUrl, redirectUrl);
        if (__DEV__) Alert.alert("Auth result", result.type);

    if (result.type !== "success") {
      return {
        status: "cancelled",
      };
    }

    // Membaca parameter dari URL callback
    const params = readParams(result.url);

    if (params.error || params.error_code) {
      return {
        status: "error",
        message: `${label} sign-in was denied or failed. ` + "Please try again.",
      };
    }

    // Mengambil access token Supabase
    const accessToken = params.access_token;

    if (!accessToken) {
      return {
        status: "error",
        message: `Supabase did not return a ${label} sign-in token.`,
      };
    }

    // Memverifikasi token ke Supabase
    const user = await authRequest("GET", "/user", undefined, accessToken);

    if (!user.ok || !isRecord(user.data)) {
      return {
        status: "error",
        message: "The server could not verify the sign-in. Please try again.",
      };
    }

    return {
      status: "success",
      accessToken,
      email: typeof user.data.email === "string" ? user.data.email.trim() : "",
      name: isRecord(user.data.user_metadata)
        ? [user.data.user_metadata.full_name, user.data.user_metadata.name].find((n) => typeof n === "string" && n.trim())?.trim() ?? ""
        : "",
    };
  } catch {
    return {
      status: "error",
      message: "Cannot open the sign-in page. Please try again.",
    };
  }
}
