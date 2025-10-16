// Authentication API for connecting mobile app to mobile backend
const MOBILE_BACKEND_URL = process.env.EXPO_PUBLIC_MOBILE_BACKEND_URL || "http://10.0.2.2:3001";

/**
 * Sign in with email and password using mobile backend
 */
export const signInWithCredentials = async (email, password) => {
  try {
    console.log("🔐 Signing in with mobile backend:", MOBILE_BACKEND_URL);

    const response = await fetch(`${MOBILE_BACKEND_URL}/api/auth/signin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "CredentialsSignin");
    }

    const data = await response.json();

    return {
      user: data.user,
      token: data.token,
    };
  } catch (error) {
    console.error("Sign in error:", error);
    throw error;
  }
};

/**
 * Sign up with email and password using mobile backend
 */
export const signUpWithCredentials = async (email, password, name) => {
  try {
    console.log("🔐 Signing up with mobile backend:", MOBILE_BACKEND_URL);

    const response = await fetch(`${MOBILE_BACKEND_URL}/api/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        name: name || email.split("@")[0],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "CredentialsSignup");
    }

    const data = await response.json();

    return {
      user: data.user,
      token: data.token,
    };
  } catch (error) {
    console.error("Sign up error:", error);
    throw error;
  }
};

/**
 * Sign in with Google OAuth via mobile backend
 * Uses dedicated mobile backend server for OAuth flow
 */
export const signInWithGoogle = async () => {
  try {
    console.log("🔍 [signInWithGoogle] Starting, MOBILE_BACKEND_URL:", MOBILE_BACKEND_URL);

    // Call mobile backend to get Google OAuth URL
    const response = await fetch(`${MOBILE_BACKEND_URL}/api/auth/google/signin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    console.log("🔍 [signInWithGoogle] Response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ [signInWithGoogle] API error:", errorText);
      throw new Error(`Failed to get Google OAuth URL: ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ [signInWithGoogle] Got OAuth URL:", data.url);

    return { url: data.url };
  } catch (error) {
    console.error("❌ [signInWithGoogle] Full error:", error);
    throw error;
  }
};

/**
 * Sign out (local only - clears stored auth data)
 */
export const signOut = async () => {
  try {
    // For mobile backend, sign out is handled locally by clearing stored auth
    console.log("🔐 Signing out (clearing local auth)");
    return true;
  } catch (error) {
    console.error("Sign out error:", error);
    throw error;
  }
};

/**
 * Verify and get current session (not implemented for mobile backend)
 * Session validation is done via JWT token
 */
export const getSession = async () => {
  try {
    // For mobile backend, session is managed via JWT token stored locally
    // This function is kept for compatibility but returns null
    console.log("🔐 Session check (JWT-based auth)");
    return null;
  } catch (error) {
    console.error("Get session error:", error);
    return null;
  }
};

export default {
  signInWithCredentials,
  signUpWithCredentials,
  signInWithGoogle,
  signOut,
  getSession,
};
