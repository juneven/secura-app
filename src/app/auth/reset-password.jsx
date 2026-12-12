import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Text from "@/components/AppText";
import { useRouter } from "expo-router";
import AuthScreen from "@/components/AuthScreen";
import AuthHeader from "@/components/AuthHeader";
import AuthInput from "@/components/AuthInput";
import FormMessage from "@/components/FormMessage";
import PrimaryButton from "@/components/PrimaryButton";
import IllustrationPlaceholder from "@/components/IllustrationPlaceholder";
import { Colors } from "@/constants/colors";
import { resetPassword } from "@/services/auth";
import { session } from "@/services/session";
import {
  validateConfirm,
  validatePassword,
} from "@/utils/validation";

export default function ResetPasswordScreen() {
  const router = useRouter();

  // Form State
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // Validation State
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(undefined);
  const [loading, setLoading] = useState(false);

  // Periksa ketersediaan reset token
  const hasToken = !!session.getResetToken();

  // Mengirim password baru ke server
  const onReset = async () => {
    if (loading) return;

    const resetToken = session.getResetToken();

    if (!resetToken) {
      setFormError(
        "Password reset session not found. Please start again."
      );
      return;
    }

    // Validasi password
    const e = {
      password: validatePassword(password),
      confirm: validateConfirm(password, confirm),
    };

    setErrors(e);
    setFormError(undefined);

    if (e.password || e.confirm) return;

    setLoading(true);

    try {
      const result = await resetPassword({
        resetToken,
        newPassword: password,
      });

      // Server menolak permintaan reset
      if (!result.ok) {
        setFormError(result.error.message);
        return;
      }

      // Reset berhasil, bersihkan token
      await session.clearResetToken();

      // Tandai password berhasil diperbarui
      await session.markPasswordUpdated();

      // Navigasi ke halaman sukses
      router.replace("/auth/password-updated");
    } catch (err) {
      console.error("Reset password error:", err);

      setFormError(
        "Something went wrong while changing the password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Tanpa reset token, halaman tidak dapat digunakan
  if (!hasToken) {
    return (
      <AuthScreen>
        <IllustrationPlaceholder
          name="resetHero"
          size={150}
        />

        <AuthHeader title="Reset Password" />

        <FormMessage
          kind="error"
          text="Password reset session not found. Start again from Forgot Password."
        />

        <PrimaryButton
          title="Forgot Password"
          onPress={() => router.replace("/forgot-password")}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen>
      <IllustrationPlaceholder
        name="resetHero"
        size={150}
      />

      <AuthHeader
        title="Reset Password"
        subtitle="Create a new password for your account"
      />

      <AuthInput
        leftIcon="lockIcon"
        placeholder="your password"
        isPassword
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        textContentType="newPassword"
      />

      <AuthInput
        leftIcon="lockIcon"
        placeholder="confirm password"
        isPassword
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        textContentType="newPassword"
      />

      <FormMessage
        kind="error"
        text={formError}
      />

      <PrimaryButton
        title="Reset Password"
        onPress={onReset}
        loading={loading}
        style={styles.submit}
      />

      <Pressable
        onPress={() => router.replace("/auth/forgot-password")}
        disabled={loading}
        hitSlop={8}
        style={styles.back}
      >
        <Text style={styles.link}>
          Start over
        </Text>
      </Pressable>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  submit: {
    marginTop: 4,
  },

  back: {
    marginTop: 22,
  },

  link: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
});