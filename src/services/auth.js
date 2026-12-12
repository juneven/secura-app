import { ENDPOINTS } from "@/config/api";
import { apiPost, authRequest, isRecord } from "@/services/api";

// Respons error ketika data server tidak valid
const bad = (message) => ({
  ok: false,
  error: {
    kind: "bad-response",
    message,
  },
});

// Mengambil access token dari respons server
const tokenOf = (body) => (isRecord(body) && typeof body.access_token === "string" && body.access_token ? body.access_token : null);

// Mengakhiri sesi autentikasi di server
async function endServerSession(token) {
  await authRequest("POST", "/logout", undefined, token);
}

export async function logout(token) {
  if (!token) {
    return {
      ok: true,
      data: true,
    };
  }

  const res = await authRequest("POST", "/logout?scope=local", undefined, token);

  return res.ok
    ? {
        ok: true,
        data: true,
      }
    : res;
}

// Supabase mengirim kode verifikasi ke email
export async function register(p) {
  const res = await authRequest("POST", "/signup", {
    email: p.email,
    password: p.password,
    data: {
      username: p.username,
    },
  });

  if (!res.ok) return res;

  if (!isRecord(res.data)) {
    return bad("The server did not confirm the registration. Please try again.");
  }

  // Jika sesi tersedia, Confirm Email mungkin nonaktif
  const token = tokenOf(res.data);

  if (token) {
    await endServerSession(token);

    return bad("Email verification is not enabled in Supabase (Authentication > Sign In / Providers > Email > Confirm email).");
  }

  // Identitas kosong dapat menandakan email sudah terdaftar
  if (Array.isArray(res.data.identities) && res.data.identities.length === 0) {
    return {
      ok: false,
      error: {
        kind: "http",
        code: "EMAIL_TAKEN",
        message: "This email is already registered. Please sign in, or use Forgot Password if you forgot your password.",
      },
    };
  }

  return {
    ok: true,
    data: true,
  };
}

// Mengirim ulang kode verifikasi email
export async function resendVerification(p) {
  const res = await authRequest("POST", "/resend", {
    type: "signup",
    email: p.email,
  });

  return res.ok ? { ok: true, data: true } : res;
}

// Memverifikasi kode email setelah signup
export async function verifyEmail(p) {
  const res = await authRequest("POST", "/verify", {
    type: "email",
    email: p.email,
    token: p.code,
  });

  if (!res.ok) return res;

  const token = tokenOf(res.data);

  if (!token) {
    return bad("The server did not confirm the verification. Please try again.");
  }

  // Akhiri sesi agar pengguna melanjutkan ke Login
  await endServerSession(token);

  return {
    ok: true,
    data: true,
  };
}

// Login menggunakan email dan password
export async function login(p) {
  const res = await authRequest("POST", "/token?grant_type=password", {
    email: p.email,
    password: p.password,
  });

  if (!res.ok) return res;

  const token = tokenOf(res.data);

  return token
    ? {
        ok: true,
        data: token,
      }
    : bad("The sign-in response from the server is invalid.");
}

// Meminta kode untuk reset password
// Respons sama untuk email terdaftar maupun tidak
export async function forgotPassword(p) {
  const res = await authRequest("POST", "/recover", {
    email: p.email,
  });

  return res.ok
    ? {
        ok: true,
        data: true,
      }
    : res;
}

// Memverifikasi OTP untuk reset password
export async function verifyResetCode(p) {
  const res = await authRequest("POST", "/verify", {
    type: "recovery",
    email: p.email,
    token: p.code,
  });

  if (!res.ok) return res;

  const token = tokenOf(res.data);

  return token
    ? {
        ok: true,
        data: token,
      }
    : bad("The verification response from the server is invalid.");
}

// Mengubah password menggunakan recovery token
export async function resetPassword(p) {
  const res = await authRequest(
    "PUT",
    "/user",
    {
      password: p.newPassword,
    },
    p.resetToken,
  );

  if (!res.ok) return res;

  if (!isRecord(res.data)) {
    return bad("The server did not confirm the password change.");
  }

  // Akhiri sesi setelah password diperbarui
  await endServerSession(p.resetToken);

  return {
    ok: true,
    data: true,
  };
}

// Login sosial melalui backend lama
async function callCustomApi(path, payload, parse, missing) {
  const res = await apiPost(path, payload);

  if (!res.ok) return res;

  const data = parse(res.data);

  return data === null
    ? bad(missing)
    : {
        ok: true,
        data,
      };
}

// Menukar kode login sosial menjadi access token
export const exchangeSocialCode = (p) => callCustomApi(ENDPOINTS.socialExchange, p, tokenOf, "The social sign-in response from the server is invalid.");
export async function fetchAccountName(token) {
  const res = await authRequest("GET", "/user", undefined, token);

  if (!res.ok || !isRecord(res.data) || !isRecord(res.data.user_metadata)) return "";

  const meta = res.data.user_metadata;
  const found = [meta.username, meta.full_name, meta.name].find((n) => typeof n === "string" && n.trim());

  return found ? found.trim() : "";
}
