// Validasi hanya untuk kenyamanan;
// server tetap bertanggung jawab memvalidasi data.

export const PASSWORD_MIN_LENGTH = 8;

// Validasi username
export function validateUsername(value) {
  const v = value.trim();

  if (!v) return "Username wajib diisi";

  if (v.length < 3) return "Username minimal 3 karakter";

  if (v.length > 30) return "Username maksimal 30 karakter";

  if (!/^[A-Za-z0-9_.]+$/.test(v)) return "Username hanya boleh huruf, angka, titik, dan garis bawah";

  return undefined;
}

// Validasi email
export function validateEmail(value) {
  const v = value.trim();

  if (!v) return "Email wajib diisi";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Format email tidak valid";

  return undefined;
}

// Validasi password
export function validatePassword(value) {
  if (!value) return "Password wajib diisi";

  if (value.length < PASSWORD_MIN_LENGTH) return `Password minimal ${PASSWORD_MIN_LENGTH} karakter`;

  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) return "Password harus mengandung huruf dan angka";

  return undefined;
}

// Validasi konfirmasi password
export function validateConfirm(password, confirm) {
  if (!confirm) return "Konfirmasi password wajib diisi";

  if (password !== confirm) return "Konfirmasi password tidak sama";

  return undefined;
}

// Validasi kode OTP
export function validateCode(code, length) {
  if (!code) return "Kode wajib diisi";

  if (!/^\d+$/.test(code) || code.length < length) return `Masukkan ${length} digit kode`;

  return undefined;
}
