import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore } from "@/utils/theme";
import { router } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { useAuth } from "@/utils/auth/useAuth";
import * as authApi from "@/utils/auth/authApi";

export default function SignUpPage() {
  const insets = useSafeAreaInsets();
  const { currentTheme: colors } = useThemeStore();
  const { setAuth } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const errorMessages = {
    EmailCreateAccount: "This email can't be used. It may already be registered.",
    CredentialsSignup:
      "Invalid email or password. If you already have an account, try signing in instead.",
    AccessDenied: "You don't have permission to sign up.",
    Configuration: "Sign-up isn't working right now. Please try again later.",
  };

  const handleSignUp = async () => {
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      console.log("🔐 Attempting sign up with web backend...");
      // Sign up with web backend
      const authData = await authApi.signUpWithCredentials(email, password, name);

      console.log("✅ Sign up successful:", authData);
      // Store auth data in the auth store
      await setAuth(authData);

      console.log("📱 Navigating to home page");
      // Use a short delay to ensure auth state is updated
      setTimeout(() => {
        console.log("🚀 Executing navigation to home");
        router.replace("/(tabs)/home");
      }, 100);
    } catch (err) {
      console.error("❌ Sign up error:", err);
      const errorMessage =
        errorMessages[err.message] ||
        err.message ||
        "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setError(null);

      console.log("🔐 Attempting Google sign up...");
      // Get Google OAuth URL from web backend
      const { url } = await authApi.signInWithGoogle();

      console.log("🌐 Opening Google OAuth URL:", url);
      // Open Google OAuth in browser
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        throw new Error("Unable to open Google sign-up");
      }
    } catch (err) {
      console.error("❌ Google sign-up error:", err);
      setError("Google sign-up failed. Please try again.");
    }
  };

  const handleSignIn = () => {
    router.push("/signin");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingHorizontal: 24,
          justifyContent: "center",
        }}
      >
        <StatusBar style="dark" />

        {/* Title */}
        <Text
          style={{
            fontSize: 32,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Create Account
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: colors.text,
            opacity: 0.6,
            marginBottom: 40,
          }}
        >
          Sign up to get started
        </Text>

        {/* Google Sign Up Button */}
        <TouchableOpacity
          onPress={handleGoogleSignUp}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 14,
            paddingHorizontal: 20,
            borderWidth: 1.5,
            borderColor: colors.accent,
            borderRadius: 12,
            backgroundColor: colors.surface,
            marginBottom: 24,
          }}
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" style={{ marginRight: 12 }}>
            <Path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <Path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <Path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <Path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </Svg>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
            }}
          >
            Continue with Google
          </Text>
        </TouchableOpacity>

        {/* Divider */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <View style={{ flex: 1, height: 1, backgroundColor: colors.accent }} />
          <Text
            style={{
              marginHorizontal: 16,
              color: colors.text,
              opacity: 0.5,
              fontSize: 14,
            }}
          >
            Or
          </Text>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.accent }} />
        </View>

        {/* Name Input */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Full Name
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor={colors.text + "60"}
            autoCapitalize="words"
            style={{
              borderWidth: 1.5,
              borderColor: colors.accent,
              borderRadius: 12,
              backgroundColor: colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
              color: colors.text,
            }}
          />
        </View>

        {/* Email Input */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor={colors.text + "60"}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              borderWidth: 1.5,
              borderColor: colors.accent,
              borderRadius: 12,
              backgroundColor: colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
              color: colors.text,
            }}
          />
        </View>

        {/* Password Input */}
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Password
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Create a password"
            placeholderTextColor={colors.text + "60"}
            secureTextEntry
            style={{
              borderWidth: 1.5,
              borderColor: colors.accent,
              borderRadius: 12,
              backgroundColor: colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 16,
              color: colors.text,
            }}
          />
        </View>

        {/* Error Message */}
        {error && (
          <View
            style={{
              backgroundColor: "#FEE2E2",
              padding: 12,
              borderRadius: 8,
              marginBottom: 20,
            }}
          >
            <Text style={{ color: "#DC2626", fontSize: 14 }}>{error}</Text>
          </View>
        )}

        {/* Sign Up Button */}
        <TouchableOpacity
          onPress={handleSignUp}
          disabled={loading}
          style={{
            backgroundColor: colors.primary,
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: "center",
            marginBottom: 24,
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              color: colors.surface,
              fontSize: 17,
              fontWeight: "600",
            }}
          >
            {loading ? "Creating account..." : "Create Account"}
          </Text>
        </TouchableOpacity>

        {/* Sign In Link */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginBottom: insets.bottom + 20,
          }}
        >
          <Text style={{ color: colors.text, opacity: 0.6, fontSize: 15 }}>
            Already have an account?{" "}
          </Text>
          <TouchableOpacity onPress={handleSignIn}>
            <Text style={{ color: colors.primary, fontSize: 15, fontWeight: "600" }}>
              Sign in
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
