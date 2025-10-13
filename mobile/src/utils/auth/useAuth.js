import { create } from "zustand";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_STORAGE_KEY = "@levelup_auth";

// Simple auth store for managing authentication state
const useAuthStore = create((set, get) => ({
  auth: null,
  isReady: false,
  authModal: { isOpen: false, mode: "signin" },

  setAuth: async (authData) => {
    console.log("Setting auth data:", !!authData);

    if (authData) {
      // Store auth data in AsyncStorage
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    } else {
      // Clear auth data from AsyncStorage
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    }

    set({ auth: authData });
  },

  setAuthModal: (modalState) => {
    console.log("Setting auth modal:", modalState);
    set({ authModal: modalState });
  },

  initAuth: async () => {
    console.log("Initializing auth...");

    try {
      // Check for stored auth data
      const storedAuth = await AsyncStorage.getItem(AUTH_STORAGE_KEY);

      if (storedAuth) {
        const authData = JSON.parse(storedAuth);
        console.log("Found stored auth data for user:", authData.user?.email);
        set({ auth: authData, isReady: true });
      } else {
        console.log("No stored auth data found");
        set({ isReady: true });
      }
    } catch (error) {
      console.error("Error initializing auth:", error);
      set({ isReady: true });
    }
  },
}));

/**
 * This hook provides authentication functionality for screen-based auth flow.
 */
export const useAuth = () => {
  const { auth, isReady, authModal, setAuth, setAuthModal, initAuth } =
    useAuthStore();

  const signIn = () => {
    console.log("SignIn triggered");
    // Navigate to signin screen
    router.push("/signin");
  };

  const signUp = () => {
    console.log("SignUp triggered");
    // Navigate to signup screen
    router.push("/signup");
  };

  const signOut = async () => {
    console.log("SignOut triggered");
    await setAuth(null);
    router.replace("/"); // Go back to authentication screen
  };

  const isAuthenticated = isReady ? !!auth : false;

  return {
    isReady,
    isAuthenticated,
    signIn,
    signUp,
    signOut,
    auth,
    setAuth,
    authModal,
    setAuthModal,
    initAuth,
    user: auth?.user || null,
  };
};

/**
 * This hook will check if the user is authenticated and redirect to auth screen if not.
 * Use this for pages that require authentication.
 */
export const useRequireAuth = () => {
  const { isAuthenticated, isReady } = useAuth();

  if (isReady && !isAuthenticated) {
    // Redirect to signin page
    router.replace("/");
    return { isAuthenticated: false, isReady: true };
  }

  return { isAuthenticated, isReady };
};

export default useAuth;
