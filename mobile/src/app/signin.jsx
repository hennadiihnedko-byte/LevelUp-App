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

export default function LoginPage() {
  const insets = useSafeAreaInsets();
  const { currentTheme: colors } = useThemeStore();
  const { setAuth } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const errorMessages = {
    CredentialsSignin:
      "Incorrect email or password. Try again or reset your password.",
    AccessDenied: "You don't have permission to sign in.",
    Configuration: "Sign-in isn't working right now. Please try again later.",
  };

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      console.log("🔐 Attempting sign in with web backend...");
      // Sign in with web backend
      const authData = await authApi.signInWithCredentials(email, password);

      console.log("✅ Sign in successful:", authData);
      // Store auth data in the auth store
      await setAuth(authData);

      console.log("📱 Navigating to home page");
      // Navigate to home page using Expo Router
      router.replace("/(tabs)/home");
    } catch (err) {
      console.error("❌ Sign in error:", err);
      const errorMessage =
        errorMessages[err.message] ||
        err.message ||
        "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("🔐 Attempting Google sign in...");
      // Get Google OAuth URL from web backend
      const { url } = await authApi.signInWithGoogle();

      console.log("🌐 Opening Google OAuth URL:", url);
      // Open Google OAuth in browser
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        // Note: User will complete sign-in in browser and be redirected back to the app
        // The app will handle the callback in the deep link handler
      } else {
        throw new Error("Unable to open Google sign-in");
      }
    } catch (err) {
      console.error("❌ Google sign-in error:", err);
      setError(
        err.message || "Google sign-in failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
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
          Welcome Back
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: colors.text,
            opacity: 0.6,
            marginBottom: 40,
          }}
        >
          Sign in to continue
        </Text>

        {/* Google Sign In Button */}
        <TouchableOpacity
          onPress={handleGoogleSignIn}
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
        <View style={{ marginBottom: 16 }}>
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
            placeholder="Enter your password"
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

        {/* Forgot Password Link */}
        <TouchableOpacity
          style={{ alignSelf: "flex-end", marginBottom: 24 }}
        >
          <Text style={{ color: colors.primary, fontSize: 14, fontWeight: "600" }}>
            Forgot password?
          </Text>
        </TouchableOpacity>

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

        {/* Sign In Button */}
        <TouchableOpacity
          onPress={handleSignIn}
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
            {loading ? "Signing in..." : "Sign In"}
          </Text>
        </TouchableOpacity>

        {/* Sign Up Link */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginBottom: insets.bottom + 20,
          }}
        >
          <Text style={{ color: colors.text, opacity: 0.6, fontSize: 15 }}>
            Don't have an account?{" "}
          </Text>
          <TouchableOpacity onPress={() => router.push("/signup")}>
            <Text style={{ color: colors.primary, fontSize: 15, fontWeight: "600" }}>
              Sign up
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
