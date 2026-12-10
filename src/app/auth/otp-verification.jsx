import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "@/components/AppText";
import { useLocalSearchParams, useRouter } from "expo-router";
import AuthScreen from "@/components/AuthScreen";
import AuthHeader from "@/components/AuthHeader";
import FormMessage from "@/components/FormMessage";
import OTPInput from "@/components/OTPInput";
import PrimaryButton from "@/components/PrimaryButton";
import IllustrationPlaceholder from "@/components/IllustrationPlaceholder";
import { Colors } from "@/constants/colors";
import {
  forgotPassword,
  resendVerification,
  verifyEmail,
  verifyResetCode,
} from "@/services/auth";
import { session } from "@/services/session";
import { validateCode } from "@/utils/validation";

const OTP_LENGTH = 6;
const COUNTDOWN = 60;

const emptyCode = () => Array(OTP_LENGTH).fill("");

export default function OtpVerificationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Normalisasi parameter route
  const email =
    typeof params.email === "string"
      ? params.email.trim()
      : "";

  const purpose =
    typeof params.purpose === "string"
      ? params.purpose
      : "";

  const sent = params.sent === "1";

  const isReset = purpose === "reset";
  const isSignup = purpose === "signup";
  const validPurpose = isReset || isSignup;
  const canVerify = !!email && validPurpose;

  // OTP State
  const [code, setCode] = useState(emptyCode);

  // Countdown State
  const [endAt, setEndAt] = useState(
    sent ? Date.now() + COUNTDOWN * 1000 : null
  );

  const [now, setNow] = useState(Date.now());

  const seconds =
    endAt === null
      ? 0
      : Math.max(0, Math.ceil((endAt - now) / 1000));

  const startCountdown = (duration) => {
    const currentTime = Date.now();

    setNow(currentTime);
    setEndAt(currentTime + duration * 1000);
  };

  // Feedback State
  const [error, setError] = useState(undefined);
  const [info, setInfo] = useState(undefined);

  // Request State
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const busy = verifying || resending;

  // Update countdown berdasarkan waktu aktual
  useEffect(() => {
    if (endAt === null) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 500);

    return () => clearInterval(timer);
  }, [endAt]);

  // Menangani kegagalan verifikasi
  const handleFailure = (errorCode, message) => {
    setError(message || "Code verification failed.");

    if (errorCode === "CODE_EXPIRED") {
      setEndAt(null);
    }
  };

  // Verifikasi kode OTP
  const onVerify = async () => {
    if (!canVerify || busy) return;

    const codeText = code.join("");
    const invalid = validateCode(codeText, OTP_LENGTH);

    setInfo(undefined);
    setError(invalid);

    if (invalid) return;

    setVerifying(true);

    try {
      if (isReset) {
        // Verifikasi OTP untuk reset password
        const result = await verifyResetCode({
          email,
          code: codeText,
        });

        if (!result.ok) {
          handleFailure(
            result.error.code,
            result.error.message
          );
          return;
        }

        // Simpan token khusus reset password
        await session.setResetToken(result.data);

        // Lanjut ke halaman reset password
        router.replace("/auth/reset-password");
      } else {
        // Verifikasi OTP untuk pendaftaran akun
        const result = await verifyEmail({
          email,
          code: codeText,
        });

        if (!result.ok) {
          handleFailure(
            result.error.code,
            result.error.message
          );
          return;
        }

        // Email berhasil diverifikasi
        router.replace({
          pathname: "/auth/login",
          params: {
            verified: "1",
          },
        });
      }
    } catch (err) {
      console.error("OTP verification error:", err);

      setError(
        "Something went wrong during verification. Please try again."
      );
    } finally {
      setVerifying(false);
    }
  };

  // Mengirim ulang kode OTP
  const onResend = async () => {
    if (!canVerify || busy || seconds > 0) return;

    setError(undefined);
    setInfo(undefined);
    setResending(true);

    try {
      const result = isReset
        ? await forgotPassword({ email })
        : await resendVerification({ email });

      if (!result.ok) {
        setError(result.error.message);

        // Mengikuti batas waktu dari server
        if (result.error.retryAfter > 0) {
          startCountdown(result.error.retryAfter);
        }

        return;
      }

      // Reset input OTP setelah kode baru dikirim
      setCode(emptyCode());

      // Mulai countdown baru
      startCountdown(COUNTDOWN);

      setInfo("A new code has been sent to your email.");
    } catch (err) {
      console.error("OTP resend error:", err);

      setError(
        "Failed to resend the code. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  // Kembali ke halaman sebelumnya
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(
        isReset ? "/auth/forgot-password" : "/auth/signup"
      );
    }
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <AuthScreen>
      <IllustrationPlaceholder
        name="otpHero"
        size={150}
      />

      <AuthHeader
        title="Verify OTP"
        subtitle={
          email
            ? `Enter the ${OTP_LENGTH}-digit code sent to\n${email}`
            : `Enter the ${OTP_LENGTH}-digit verification code`
        }
      />

      {!email && (
        <FormMessage
          kind="error"
          text="Email not found. Start again from the previous page."
        />
      )}

      {!!email && !validPurpose && (
        <FormMessage
          kind="error"
          text="Invalid verification purpose. Start again from the previous page."
        />
      )}

      <OTPInput
        value={code}
        onChange={setCode}
        length={OTP_LENGTH}
        editable={!busy && canVerify}
      />

      <View style={styles.messages}>
        <FormMessage
          kind="error"
          text={error}
        />

        <FormMessage
          kind="success"
          text={info}
        />
      </View>

      <View style={styles.resendRow}>
        {seconds > 0 ? (
          <Text style={styles.timer}>
            {`Resend code in ${mm}:${ss}`}
          </Text>
        ) : (
          <Pressable
            onPress={onResend}
            disabled={busy || !canVerify}
            hitSlop={8}
          >
            <Text
              style={[
                styles.linkBold,
                (busy || !canVerify) && styles.dim,
              ]}
            >
              {resending ? "Sending..." : "Resend code"}
            </Text>
          </Pressable>
        )}
      </View>

      <PrimaryButton
        title="Verify"
        onPress={onVerify}
        loading={verifying}
        disabled={!canVerify || busy}
      />

      <Pressable
        onPress={goBack}
        hitSlop={8}
        style={styles.back}
        disabled={busy}
      >
        <Text style={styles.linkBold}>
          Back
        </Text>
      </Pressable>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  messages: {
    width: "100%",
    marginTop: 14,
  },

  resendRow: {
    marginVertical: 20,
  },

  timer: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },

  linkBold: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },

  dim: {
    opacity: 0.5,
  },

  back: {
    marginTop: 22,
  },
});