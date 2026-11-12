import { AUTH_BASE_URL, AUTH_CONFIG_PROBLEM } from "@/config/api";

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

// Login sosial menggunakan Supabase OAuth
// Alur implicit: URL redirect berisi token
// Jangan mencatat token atau URL hasil redirect ke log
export async function signInWithProvider(provider) {
  if (!AUTH_BASE_URL) {
    return {
      status: "error",
      message: AUTH_CONFIG_PROBLEM ?? "Supabase belum dikonfigurasi.",
    };
  }

  const label = provider === "google" ? "Google" : "Apple";

  // Periksa apakah provider diaktifkan di Supabase
  const settings = await authRequest("GET", "/settings");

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
      message: `Login ${label} belum diaktifkan di Supabase ` + `(Authentication > Sign In / Providers > ${label}).`,
    };
  }

  // Membuat URL callback untuk kembali ke aplikasi
  const redirectUrl = Linking.createURL("auth-callback");

  if (__DEV__) {
    console.log("Redirect URL untuk Supabase:", redirectUrl);
  }

  // URL awal autentikasi Supabase
  const startUrl = `${AUTH_BASE_URL}/authorize` + `?provider=${provider}` + `&redirect_to=${encodeURIComponent(redirectUrl)}`;

  try {
    // Membuka halaman login Google atau Apple
    const result = await WebBrowser.openAuthSessionAsync(startUrl, redirectUrl);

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
        message: `Login ${label} ditolak atau gagal diproses. ` + "Coba lagi.",
      };
    }

    // Mengambil access token Supabase
    const accessToken = params.access_token;

    if (!accessToken) {
      return {
        status: "error",
        message: `Supabase tidak mengembalikan token login ${label}.`,
      };
    }

    // Memverifikasi token ke Supabase
    const user = await authRequest("GET", "/user", undefined, accessToken);

    if (!user.ok || !isRecord(user.data)) {
      return {
        status: "error",
        message: "Server tidak dapat memverifikasi login. Coba lagi.",
      };
    }

    return {
      status: "success",
      accessToken,
    };
  } catch {
    return {
      status: "error",
      message: "Tidak dapat membuka halaman login. Coba lagi.",
    };
  }
}
