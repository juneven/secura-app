// Validasi hanya untuk kenyamanan;
// server tetap bertanggung jawab memvalidasi data.

export const PASSWORD_MIN_LENGTH = 8;

// Validasi username
export function validateUsername(value) {
  const v = value.trim();

  if (!v) return "Username is required";

  if (v.length < 3) return "Username must be at least 3 characters";

  if (v.length > 30) return "Username must be at most 30 characters";

  if (!/^[A-Za-z0-9_.]+$/.test(v)) return "Username may only contain letters, numbers, dots, and underscores";

  return undefined;
}

// Validasi email
export function validateEmail(value) {
  const v = value.trim();

  if (!v) return "Email is required";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Invalid email format";

  return undefined;
}

// Validasi password
export function validatePassword(value) {
  if (!value) return "Password is required";

  if (value.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;

  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) return "Password must contain letters and numbers";

  return undefined;
}

// Validasi konfirmasi password
export function validateConfirm(password, confirm) {
  if (!confirm) return "Password confirmation is required";

  if (password !== confirm) return "Password confirmation does not match";

  return undefined;
}

// Validasi kode OTP
export function validateCode(code, length) {
  if (!code) return "Code is required";

  if (!/^\d+$/.test(code) || code.length < length) return `Enter the ${length}-digit code`;

  return undefined;
}
