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
    </View>
  );
}
