import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore } from "@/utils/theme";
import { router } from "expo-router";
import { useAuth } from "@/utils/auth/useAuth";
import { ArrowLeft, User } from "lucide-react-native";

export default function EditProfilePage() {
  const insets = useSafeAreaInsets();
  const { currentTheme: colors } = useThemeStore();
  const { auth, updateProfile } = useAuth();
  const user = auth?.user || null;

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    if (!name.trim()) {
      setError("Name is required");
      setLoading(false);
      return;
    }

    try {
      console.log("💾 Updating profile...");
      await updateProfile({ name, email });
      console.log("✅ Profile updated successfully");

      Alert.alert(
        "Success",
        "Your profile has been updated successfully!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      console.error("❌ Profile update error:", err);
      setError(err.message || "Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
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
        }}
      >
        <StatusBar style="dark" />

        {/* Header */}
        <View
          style={{
            backgroundColor: colors.surface,
            paddingHorizontal: 20,
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.accent,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            onPress={handleCancel}
            style={{
              marginRight: 12,
              padding: 4,
            }}
          >
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: "bold", color: colors.text }}>
            Edit Profile
          </Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          {/* Profile Avatar */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: "#007bff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <User size={40} color="#fff" />
            </View>
            <TouchableOpacity style={{ marginTop: 12 }}>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: "600" }}>
                Change Photo
              </Text>
            </TouchableOpacity>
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
              Display Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={colors.text + "60"}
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
          <View style={{ marginBottom: 32 }}>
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
              editable={false}
              style={{
                borderWidth: 1.5,
                borderColor: colors.accent,
                borderRadius: 12,
                backgroundColor: colors.surface,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 16,
                color: colors.text,
                opacity: 0.6,
              }}
            />
            <Text
              style={{
                fontSize: 12,
                color: colors.textSecondary,
                marginTop: 6,
              }}
            >
              Email cannot be changed
            </Text>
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

          {/* Action Buttons */}
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              onPress={handleSave}
              disabled={loading}
              style={{
                backgroundColor: colors.primary,
                paddingVertical: 16,
                borderRadius: 12,
                alignItems: "center",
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
                {loading ? "Saving..." : "Save Changes"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCancel}
              disabled={loading}
              style={{
                backgroundColor: colors.surface,
                paddingVertical: 16,
                borderRadius: 12,
                alignItems: "center",
                borderWidth: 1.5,
                borderColor: colors.accent,
              }}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: 17,
                  fontWeight: "600",
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
