import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Theme palettes
export const themes = {
  roseBlush: {
    key: "roseBlush",
    name: "Rosé Blush",
    primary: "#E8B4C8",
    background: "#FFF9FB",
    surface: "#FEF4F7",
    text: "#4A2E3A",
    textSecondary: "#8B6B7A",
    accent: "#FFE8F0",
    border: "#F0D0DC",
    inputBackground: "#FEF4F7",
    priority: {
      low: "#F8D4E0",
      medium: "#E8B4C8",
      high: "#D87FA0",
    },
  },
  roseBlushDark: {
    key: "roseBlushDark",
    name: "Rosé Blush Dark",
    primary: "#E8B4C8",
    background: "#1A0F14",
    surface: "#2A1D24",
    text: "#FFE8F0",
    textSecondary: "#D9B3C7",
    accent: "#3A2B33",
    border: "#4A3943",
    inputBackground: "#2A1D24",
    priority: {
      low: "#F8D4E0",
      medium: "#E8B4C8",
      high: "#D87FA0",
    },
  },
  skyMist: {
    key: "skyMist",
    name: "Sky Mist",
    primary: "#C8DCE8",
    background: "#FAFCFE",
    surface: "#F4F9FC",
    text: "#2E3A47",
    textSecondary: "#5A6B78",
    accent: "#E5F1FA",
    border: "#D0E0EC",
    inputBackground: "#F4F9FC",
    priority: {
      low: "#E3F2FD",
      medium: "#C8DCE8",
      high: "#7BA8C8",
    },
  },
  skyMistDark: {
    key: "skyMistDark",
    name: "Sky Mist Dark",
    primary: "#C8DCE8",
    background: "#0F1A1F",
    surface: "#1D2A2F",
    text: "#E5F1FA",
    textSecondary: "#A8C5D9",
    accent: "#2B3A3F",
    border: "#3B4A4F",
    inputBackground: "#1D2A2F",
    priority: {
      low: "#E3F2FD",
      medium: "#C8DCE8",
      high: "#7BA8C8",
    },
  },
  sageGlow: {
    key: "sageGlow",
    name: "Sage Glow",
    primary: "#C8DCC0",
    background: "#FAFCF9",
    surface: "#F4F9F2",
    text: "#2F3B2F",
    textSecondary: "#5A6B5A",
    accent: "#E8F2E1",
    border: "#D0E8C5",
    inputBackground: "#F4F9F2",
    priority: {
      low: "#E0F0D8",
      medium: "#C8DCC0",
      high: "#8BAC7A",
    },
  },
  sageGlowDark: {
    key: "sageGlowDark",
    name: "Sage Glow Dark",
    primary: "#C8DCC0",
    background: "#0F1A0F",
    surface: "#1D2A1D",
    text: "#E8F2E1",
    textSecondary: "#B8D5AC",
    accent: "#2B3A2B",
    border: "#3B4A3B",
    inputBackground: "#1D2A1D",
    priority: {
      low: "#E0F0D8",
      medium: "#C8DCC0",
      high: "#8BAC7A",
    },
  },
  oatMilk: {
    key: "oatMilk",
    name: "Oat Milk",
    primary: "#E8DCC8",
    background: "#FFFCF8",
    surface: "#FEF9F4",
    text: "#3B2F2F",
    textSecondary: "#6B5B5B",
    accent: "#F5F0EA",
    border: "#E8DCC6",
    inputBackground: "#FEF9F4",
    priority: {
      low: "#F0E6D2",
      medium: "#E8DCC8",
      high: "#C8B89A",
    },
  },
  oatMilkDark: {
    key: "oatMilkDark",
    name: "Oat Milk Dark",
    primary: "#E8DCC8",
    background: "#1A1614",
    surface: "#2A2420",
    text: "#F5F0EA",
    textSecondary: "#C9B99B",
    accent: "#3A332C",
    border: "#4A3E36",
    inputBackground: "#2A2420",
    priority: {
      low: "#F0E6D2",
      medium: "#E8DCC8",
      high: "#C8B89A",
    },
  },
  espressoBloom: {
    key: "espressoBloom",
    name: "Espresso Bloom",
    primary: "#6B4F3C",
    background: "#FFF9F5",
    surface: "#FEF4EE",
    text: "#3B2F2F",
    textSecondary: "#6B5B5B",
    accent: "#F5EEE8",
    border: "#D4C4B8",
    inputBackground: "#FEF4EE",
    priority: {
      low: "#C8B8A8",
      medium: "#6B4F3C",
      high: "#4A3328",
    },
  },
  espressoBloomDark: {
    key: "espressoBloomDark",
    name: "Espresso Bloom Dark",
    primary: "#6B4F3C",
    background: "#1A1410",
    surface: "#2A2218",
    text: "#F5EEE8",
    textSecondary: "#C9B99B",
    accent: "#3A302A",
    border: "#4A3E36",
    inputBackground: "#2A2218",
    priority: {
      low: "#C8B8A8",
      medium: "#6B4F3C",
      high: "#4A3328",
    },
  },
};

const THEME_STORAGE_KEY = "@theme_selection";

export const useThemeStore = create((set, get) => ({
  currentTheme: themes.roseBlush, // Default to Rosé Blush

  setTheme: async (themeKey) => {
    const theme = themes[themeKey];
    if (theme) {
      set({ currentTheme: theme });
      try {
        await AsyncStorage.setItem(THEME_STORAGE_KEY, themeKey);
      } catch (error) {
        console.error("Failed to save theme:", error);
      }
    }
  },

  loadTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && themes[savedTheme]) {
        set({ currentTheme: themes[savedTheme] });
      }
    } catch (error) {
      console.error("Failed to load theme:", error);
    }
  },

  // Helper to get current colors
  colors: () => get().currentTheme,
}));

// Hook for easier theme access
export const useTheme = () => {
  const currentTheme = useThemeStore((state) => state.currentTheme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const loadTheme = useThemeStore((state) => state.loadTheme);

  return {
    theme: {
      colors: currentTheme,
    },
    setTheme,
    loadTheme,
  };
};
