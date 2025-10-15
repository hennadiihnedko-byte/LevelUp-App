import { Stack, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@/utils/auth/useAuth";
import { AuthModal } from "@/utils/auth/useAuthModal";
import * as Linking from "expo-linking";
import customFetch from "@/__create/fetch";

// Install custom fetch polyfill globally for both web and native
if (typeof window !== 'undefined') {
  window.fetch = customFetch;
  globalThis.fetch = customFetch;
} else if (typeof global !== 'undefined') {
  global.fetch = customFetch;
}

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { isReady, initAuth, setAuth } = useAuth();

  useEffect(() => {
    console.log("🚀 Daily Planner App initializing...");
    console.log("📱 Platform:", require("react-native").Platform.OS);

    const envVars = {
      EXPO_PUBLIC_BASE_URL: process.env.EXPO_PUBLIC_BASE_URL,
      EXPO_PUBLIC_PROXY_BASE_URL: process.env.EXPO_PUBLIC_PROXY_BASE_URL,
      EXPO_PUBLIC_HOST: process.env.EXPO_PUBLIC_HOST,
      EXPO_PUBLIC_PROJECT_GROUP_ID: process.env.EXPO_PUBLIC_PROJECT_GROUP_ID,
    };

    Object.entries(envVars).forEach(([key, value]) => {
      console.log(`  ${key}: ${value ? "SET" : "MISSING"}`);
    });

    console.log("🔐 Initializing auth system...");
    initAuth();
  }, [initAuth]);

  // Handle deep links for OAuth callback
  useEffect(() => {
    // Only handle deep links on native platforms (iOS/Android)
    // On web, deep linking works differently and causes issues
    const platform = require("react-native").Platform.OS;
    if (platform === "web") {
      return;
    }

    const handleDeepLink = async (event) => {
      const url = event.url;

      // Filter out Metro bundler URLs
      if (!url || url.includes(".bundle") || url.includes("transform.")) {
        return;
      }

      console.log("Deep link received:", url);

      const { queryParams } = Linking.parse(url);

      // Handle 'jwt' parameter from mobile backend OAuth callback
      if (queryParams?.jwt && queryParams?.user) {
        try {
          const user = JSON.parse(decodeURIComponent(queryParams.user));
          const authData = {
            token: queryParams.jwt,
            user: user,
          };

          console.log("✅ Google OAuth successful, storing auth data");
          await setAuth(authData);
          router.replace("/hello-world");
        } catch (error) {
          console.error("Error parsing OAuth callback:", error);
        }
      }

      // Handle error parameter from OAuth callback
      if (queryParams?.error) {
        console.error("❌ OAuth error:", queryParams.error);
        router.replace("/signin");
      }
    };

    // Listen for deep links
    const subscription = Linking.addEventListener("url", handleDeepLink);

    // Check if app was opened via deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink({ url });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []); // Empty dependencies - only run once

  useEffect(() => {
    if (isReady) {
      console.log("✅ Auth system ready, hiding splash screen");
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="signin" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
          <Stack.Screen name="hello-world" options={{ headerShown: false }} />
          <Stack.Screen name="quick-add" options={{ presentation: "modal" }} />
          <Stack.Screen name="yearly-goals" options={{ headerShown: false }} />
          <Stack.Screen name="test-auth" options={{ headerShown: false }} />
          <Stack.Screen name="auth-debug" options={{ headerShown: false }} />
          <Stack.Screen
            name="test-platform-auth"
            options={{ headerShown: false }}
          />
        </Stack>
        <AuthModal />
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
