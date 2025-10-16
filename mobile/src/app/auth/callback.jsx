import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useThemeStore } from "@/utils/theme";
import { useAuth } from "@/utils/auth/useAuth";

export default function AuthCallback() {
  const { currentTheme: colors } = useThemeStore();
  const { setAuth } = useAuth();
  const params = useLocalSearchParams();
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Check if there's an error from the OAuth callback
        if (params.error) {
          console.error("❌ OAuth callback error:", params.error);
          setError(
            typeof params.error === "string"
              ? params.error
              : "Authentication failed"
          );
          // Wait a bit before redirecting back to signin
          setTimeout(() => {
            router.replace("/signin");
          }, 2000);
          return;
        }

        // Get JWT and user data from the callback parameters
        const jwt = params.jwt;
        const userStr = params.user;

        if (!jwt || !userStr) {
          console.error("❌ Missing auth data in callback");
          setError("Authentication failed. Missing credentials.");
          setTimeout(() => {
            router.replace("/signin");
          }, 2000);
          return;
        }

        // Parse user data
        let user;
        try {
          user =
            typeof userStr === "string" ? JSON.parse(userStr) : userStr;
        } catch (err) {
          console.error("❌ Failed to parse user data:", err);
          setError("Authentication failed. Invalid user data.");
          setTimeout(() => {
            router.replace("/signin");
          }, 2000);
          return;
        }

        console.log("✅ OAuth callback successful, storing auth data");

        // Store auth data
        await setAuth({
          user,
          token: jwt,
        });

        console.log("📱 Redirecting to home page");

        // Navigate to home page
        router.replace("/(tabs)/home");
      } catch (err) {
        console.error("❌ Auth callback processing error:", err);
        setError("Failed to complete authentication. Please try again.");
        setTimeout(() => {
          router.replace("/signin");
        }, 2000);
      }
    };

    handleCallback();
  }, [params]);

  // Don't render anything - instant redirect
  return null;
}
