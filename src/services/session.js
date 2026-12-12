import { Alert } from "react-native";

// Token hanya disimpan di memori.
// Jangan simpan token di AsyncStorage atau log.
let accessToken = null;
let resetToken = null;
let passwordUpdated = false;

export const session = {
  // Menyimpan access token setelah login berhasil
  setAccessToken(token) {
    accessToken = token;
  },

  // Memeriksa apakah access token tersedia
  hasSession: () => accessToken !== null,

  getAccessToken: () => accessToken,

  // Menghapus sesi login
  clear() {
    accessToken = null;
  },

  // Menyimpan token sementara untuk reset password
  setResetToken(token) {
    resetToken = token;
  },

  // Mengambil token reset password
  getResetToken: () => resetToken,

  // Menghapus token reset password
  clearResetToken() {
    resetToken = null;
  },

  // Menandai password berhasil diperbarui
  markPasswordUpdated() {
    passwordUpdated = true;
  },

  // Memeriksa status perubahan password
  wasPasswordUpdated: () => passwordUpdated,

  // Menghapus penanda perubahan password
  clearPasswordUpdated() {
    passwordUpdated = false;
  },
};

// Notifikasi setelah server mengonfirmasi login
export function showLoggedInNotice() {
  Alert.alert("Signed in", "Welcome to Secura!");
}
