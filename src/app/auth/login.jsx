import AuthHeader from "@/components/AuthHeader";
import AuthInput from "@/components/AuthInput";
import AuthScreen from "@/components/AuthScreen";
import FormMessage from "@/components/FormMessage";
import IllustrationPlaceholder from "@/components/IllustrationPlaceholder";
import PrimaryButton from "@/components/PrimaryButton";
import SocialLoginButton from "@/components/SocialLoginButton";
import { Colors } from "@/constants/colors";
import { login } from "@/services/auth";
import { fetchAccountName } from "@/services/auth";
import { setConnectivityReport, useConnectivityReport } from "@/services/connectivity";
import { setProfile } from "@/services/profile";
import { session, showLoggedInNotice } from "@/services/session";
import { validateEmail } from "@/utils/validation";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Text from "@/components/AppText";

const PRIMARY_BLUE_CONTRAST = "#1668C4";

export default function LoginScreen() {
  const router = useRouter();
  const { verified } = useLocalSearchParams();
  const connectivity = useConnectivityReport();

  const passwordInputRef = useRef(null);
  const emptyResetTimerRef = useRef(null);

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Validation State
  const [errors, setErrors] = useState({});
  const [emptyFlash, setEmptyFlash] = useState(false);
  const [formError, setFormError] = useState(undefined);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [loading, setLoading] = useState(false);

  const clearEmptyTimer = () => {
    if (emptyResetTimerRef.current) {
      clearTimeout(emptyResetTimerRef.current);
      emptyResetTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearEmptyTimer();
  }, []);

  // Validasi real-time saat pengguna mengetik email
  const handleEmailChange = (text) => {
    clearEmptyTimer();
    setEmptyFlash(false);
    setFormError(undefined);
    setEmail(text);

    setErrors((prev) => ({
      ...prev,
      email: validateEmail(text),
    }));
  };

  // Validasi real-time saat pengguna mengetik password
  const handlePasswordChange = (text) => {
    clearEmptyTimer();
    setEmptyFlash(false);
    setFormError(undefined);
    setPassword(text);

    setErrors((prev) => ({
      ...prev,
      password: text ? undefined : "Password is required",
    }));
  };

  // Sign In Handler
  const onLogin = async () => {
    if (loading) return;

    clearEmptyTimer();
    setFormError(undefined);
    setNeedsVerify(false);

    const isAllEmpty = !email.trim() && !password;

    const e = {
      email: validateEmail(email),
      password: password ? undefined : "Password is required",
    };

    setErrors(e);

    if (isAllEmpty) {
      setEmptyFlash(true);
      emptyResetTimerRef.current = setTimeout(() => {
        setErrors({});
        setEmptyFlash(false);
        emptyResetTimerRef.current = null;
      }, 3000);
      return;
    }

    setEmptyFlash(false);

    if (e.email || e.password) return;

    if (Platform.OS === "web" && typeof navigator !== "undefined" && !navigator.onLine) {
      setConnectivityReport({
        ...connectivity,
        internet: { state: "unreachable", reason: "network" },
        checkedAt: Date.now(),
      });
      setFormError("No internet connection. Check your connection and try again.");
      return;
    }

    setLoading(true);

    try {
      const result = await login({
        email: email.trim(),
        password,
      });

      if (result.ok) {
        session.setAccessToken(result.data);
        setProfile({ email: email.trim() });

        const accountName = await fetchAccountName(result.data);

        if (accountName) setProfile({ name: accountName });

        showLoggedInNotice();
        router.replace("/loading");
        return;
      }

      if (result.error?.kind === "network") {
        setConnectivityReport({
          ...connectivity,
          internet: { state: "unreachable", reason: "network" },
          checkedAt: Date.now(),
        });
      }

      setFormError(result.error.message);
      setNeedsVerify(
        result.error.code === "EMAIL_NOT_VERIFIED"
      );
    } catch (error) {
      setFormError(
        "Something went wrong while signing in. Please try again."
      );
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const goVerify = () => {
    router.push({
      pathname: "/auth/otp-verification",
      params: {
        email: email.trim(),
        purpose: "signup",
        sent: "0",
      },
    });
  };
  
return (
    <AuthScreen>
      <View style={styles.headerSection}>
        <IllustrationPlaceholder
          name="loginHero"
          size={170}
        />

        <AuthHeader
          title="Welcome back!"
          subtitle="Sign in to your Secura account."
        />
      </View>

      {verified === "1" && (
        <FormMessage
          kind="success"
          text="Email verified successfully. Please sign in."
        />
      )}

      <AuthInput
        label="Email address"
        leftIcon="mailIcon"
        placeholder="name@example.com"
        keyboardType="email-address"
        value={email}
        onChangeText={handleEmailChange}
        error={errors.email}
        forceError={emptyFlash}
        autoComplete="email"
        textContentType="emailAddress"
        importantForAutofill="yes"
        returnKeyType="next"
        onSubmitEditing={() => passwordInputRef.current?.focus?.()}
        containerStyle={styles.inputGap}
      />

      <AuthInput
        ref={passwordInputRef}
        label="Password"
        leftIcon="lockIcon"
        placeholder="Enter your password"
        isPassword
        value={password}
        onChangeText={handlePasswordChange}
        error={errors.password}
        forceError={emptyFlash}
        autoComplete="current-password"
        textContentType="password"
        importantForAutofill="yes"
        returnKeyType="done"
        onSubmitEditing={onLogin}
        containerStyle={styles.passwordGap}
      />

      <Pressable
        onPress={() => router.push("/auth/forgot-password")}
        style={styles.forgot}
        hitSlop={10}
      >
        <Text style={styles.forgotLink}>
          Forgot password?
        </Text>
      </Pressable>

      <FormMessage
        kind="error"
        text={formError}
      />

      {needsVerify && (
        <Pressable
          onPress={goVerify}
          hitSlop={8}
          style={styles.verify}
        >
          <Text style={styles.linkBold}>
            Verify email now
          </Text>
        </Pressable>
      )}

      <PrimaryButton
        title="Sign in"
        onPress={onLogin}
        loading={loading}
        style={styles.signInButton}
        textStyle={styles.signInButtonText}
      />

      <SocialLoginButton
        disabled={loading}
        onAuthenticated={() => {
          showLoggedInNotice();
          router.replace("/loading");
        }}
      />

      <View style={styles.footer}>
        <Text style={styles.muted}>
          {"Don't have an account? "}
        </Text>

        <Pressable
          onPress={() => router.push("/auth/signup")}
          hitSlop={10}
        >
          <Text style={styles.linkBold}>
            Sign up
          </Text>
        </Pressable>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    alignItems: "center",
    marginTop: -12,
    marginBottom: 4,
  },

  inputGap: {
    marginBottom: 16,
  },

  passwordGap: {
    marginBottom: 8,
  },

  forgot: {
    alignSelf: "flex-end",
    marginBottom: 18,
    marginTop: 2,
    paddingVertical: 4,
  },

  verify: {
    marginBottom: 14,
  },

  forgotLink: {
    fontSize: 13,
    color: PRIMARY_BLUE_CONTRAST,
    fontWeight: "500",
  },

  signInButton: {
    backgroundColor: PRIMARY_BLUE_CONTRAST,
    shadowColor: "#0F1B33",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 1,
  },

  signInButtonText: {
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    marginTop: 18,
    alignItems: "center",
  },

  muted: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  linkBold: {
    fontSize: 13,
    color: PRIMARY_BLUE_CONTRAST,
    fontWeight: "600",
  },
});