import { create } from "zustand";
import { authApi } from "../api/auth.api";
import { setToken, getToken, removeToken } from "../utils/storage";
import { disconnectVendorSocket } from "../service/socket";

export const useAuthStore = create((set, get) => ({
  /* ================= STATE ================= */
  token: null,
  user: null,

  authLoading: false,
  hydrated: false,
  profileFetched: false,
  otpSessionId: null,
  isRegistered: null,

  // 🔥 App status (MAIN THING)
  appStatus: null,
  currentScreen: null,
  onboardingSteps: {},
  uiFlags: {},

  /* ================= AUTH READY ================= */
  isAuthReady: () => {
    const { hydrated, token, profileFetched } = get();
    if (!hydrated) return false;
    if (!token) return true;
    return profileFetched;
  },

  /* ================= HYDRATE ================= */
  hydrate: async () => {
    try {
      const token = await getToken();

      if (!token) {
        set({
          token: null,
          user: null,
          hydrated: true,
          profileFetched: true,
        });
        return;
      }

      set({
        token,
        hydrated: true,
        profileFetched: false,
      });
    } catch (e) {
      console.log("Hydrate error:", e);

      set({
        token: null,
        user: null,
        hydrated: true,
        profileFetched: true,
      });
    }
  },

  /* ================= FETCH APP STATUS ================= */
  fetchAppStatus: async () => {
    try {
      const res = await authApi.getStatusOfOnboard();
      // ⚠️ IMPORTANT FIX
      const data = res.data;

      set({
        appStatus: data,
        user: data?.agent,
        currentScreen: data?.current_screen || null,
        onboardingSteps: data?.onboarding?.steps || {},
        uiFlags: data?.ui_flags || {},
        profileFetched: true,
      });

      return data;
    } catch (error) {
      console.log("App status error:", error);
      set({
        appStatus: null,
        user: null,
        currentScreen: "",
        onboardingSteps: {},
        uiFlags: {},
        profileFetched: true,
      });

      // fallback
      set({
        profileFetched: true,
      });

      return { error: true };
    }
  },

  /* ================= SEND OTP ================= */
  sendOtp: async (phone) => {
    try {
      set({ authLoading: true });

      const res = await authApi.loginOrRegister({
        mobile_number: phone,
      });
      console.log(res);
      set({
        isRegistered: res?.isRegistered ?? null,
        otpSessionId: res?.otpSessionId || null,
        authLoading: false,
      });

      return res;
    } catch (e) {
      console.log(e);

      set({ authLoading: false });

      throw e;
    }
  },

  /* ================= VERIFY OTP ================= */
  verifyOtp: async (payload) => {
    try {
      set({ authLoading: true });
      const { otpSessionId } = get();

      const res = await authApi.verifyOtp({
        ...payload,
        sessionId: otpSessionId || "rider-app",
      });

      // ⚠️ HANDLE CONFLICT FIRST
      if (res?.conflict) {
        set({ authLoading: false });
        return res; // 👈 return early
      }

      // ❌ SAFETY CHECK
      if (!res?.token) {
        set({ authLoading: false });
        return res;
      }

      // ✅ ONLY STORE TOKEN WHEN VALID
      await setToken(res.token);

      set({
        token: res.token,
        authLoading: false,
      });

      // 🔥 Fetch app state
      await get().fetchAppStatus();

      return res;
    } catch (e) {
      console.log(e);
      set({ authLoading: false });
      throw e;
    }
  },

  /* ================= LOGOUT ================= */
  logout: async () => {
    try {
      await removeToken();
      disconnectVendorSocket();

      set({
        token: null,
        user: null,
        isRegistered: null,
        hydrated: true,
        profileFetched: false,

        // reset app state
        appStatus: null,
        currentScreen: null,
        onboardingSteps: {},
        uiFlags: {},
      });
    } catch (e) {
      console.log("Logout error:", e);
    }
  },

  /* ================= HELPERS ================= */

  // 🔥 Get current screen directly
  getCurrentScreen: () => get().currentScreen,

  // 🔥 Check step completion
  isStepCompleted: (step) => {
    return get().onboardingSteps?.[step]?.completed || false;
  },

  // 🔥 Force refresh (after form submit)
  refreshAppStatus: async () => {
    return await get().fetchAppStatus();
  },
}));
