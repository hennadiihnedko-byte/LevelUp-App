import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeStore } from "@/utils/theme";
import { useAuth } from "@/utils/auth/useAuth";
import { Palette, User, ChevronRight, Edit3, Cloud, Target, LogOut, Activity } from "lucide-react-native";

export default function AccountPage() {
  console.log("🔵 STEP 1: Account page rendering - basic structure");

  const insets = useSafeAreaInsets();
  const { currentTheme: colors } = useThemeStore();
  const { auth, signOut } = useAuth();
  const user = auth?.user || null;
  const [refreshing, setRefreshing] = useState(false);

  console.log("🔵 STEP 1: User from auth:", user?.email);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleSignOut = async () => {
    console.log("🔴 Sign out initiated");
    await signOut();
  };

  return (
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
        }}
      >
        <Text style={{ fontSize: 28, fontWeight: "bold", color: colors.text }}>
          Account
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* User Info Card */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <View style={{ alignItems: "center", marginBottom: 20 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "#007bff",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <User size={32} color="#fff" />
            </View>

            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                color: colors.text,
                marginBottom: 4,
              }}
            >
              {user?.name || "User"}
            </Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>
              {user?.email || "No email"}
            </Text>
          </View>
        </View>

        {/* Menu Items */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            marginBottom: 20,
          }}
        >
          {/* Edit Profile */}
          <TouchableOpacity
            onPress={() => router.push("/edit-profile")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#e3f2fd",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <Edit3 size={20} color="#2196f3" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
                Edit Profile
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>
                Update your display name and photo
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Wellness Goals */}
          <TouchableOpacity
            onPress={() => console.log("Wellness Goals clicked")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#e8f5e8",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <Activity size={20} color="#4caf50" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
                Wellness Goals
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>
                Set your daily water, steps, and sleep targets
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Appearance / Theme */}
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/appearance")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#f3e5f5",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <Palette size={20} color="#9c27b0" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
                Appearance / Theme
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>
                Customize colors and appearance
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Weather Location */}
          <TouchableOpacity
            onPress={() => console.log("Weather Location clicked")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#fff3e0",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <Cloud size={20} color="#ff9800" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
                Weather Location
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>
                Choose your weather location source
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Progress & Analytics */}
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/analytics")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 16,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#ffebee",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 16,
              }}
            >
              <Target size={20} color="#f44336" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
                Progress & Analytics
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 2 }}>
                View your wellness trends and stats
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          onPress={handleSignOut}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#ffebee",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 16,
            }}
          >
            <LogOut size={20} color="#dc3545" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#dc3545" }}>
              Sign Out
            </Text>
            <Text style={{ fontSize: 14, color: "#6c757d", marginTop: 2 }}>
              Sign out of your account
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
