import { View, Text, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore } from "@/utils/theme";
import { useAuth } from "@/utils/auth/useAuth";

export default function HelloWorldPage() {
  const insets = useSafeAreaInsets();
  const { currentTheme: colors } = useThemeStore();
  const { signOut, user } = useAuth();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: insets.top,
        paddingHorizontal: 24,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <StatusBar style="dark" />

      {/* Hello World Message */}
      <Text
        style={{
          fontSize: 48,
          fontWeight: "bold",
          color: colors.primary,
          marginBottom: 16,
          textAlign: "center",
        }}
      >
        Hello World!
      </Text>

      {/* Welcome Message */}
      {user && (
        <Text
          style={{
            fontSize: 20,
            color: colors.text,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Welcome, {user.name}!
        </Text>
      )}

      <Text
        style={{
          fontSize: 16,
          color: colors.text,
          opacity: 0.7,
          marginBottom: 48,
          textAlign: "center",
        }}
      >
        You have successfully signed in
      </Text>

      {/* Sign Out Button */}
      <TouchableOpacity
        onPress={signOut}
        style={{
          backgroundColor: colors.primary,
          paddingVertical: 16,
          paddingHorizontal: 32,
          borderRadius: 12,
          minWidth: 200,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: colors.surface,
            fontSize: 17,
            fontWeight: "600",
          }}
        >
          Sign Out
        </Text>
      </TouchableOpacity>
    </View>
  );
}
