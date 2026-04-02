import { create } from "zustand";
import { authApi } from "../api/auth.api";
import {
  saveToken,
  getToken,
  removeToken,
  clearBranch,
} from "../utils/storage";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { disconnectVendorSocket } from "../service/socket";

export const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  authLoading: false,
  profileLoading: false,
  hydrated: false,
  otpSessionId: null,
  isRegistered: null,
  profileFetched: false,

  /* ---------------- AUTH READY ---------------- */
  isAuthReady: () => {
    const { hydrated, token, profileFetched } = get();

    if (!hydrated) return false;

    // no token → ready (user not logged in)
    if (!token) return true;

    // token exists → wait for profile
    return profileFetched;
  },

  /* ---------------- HYDRATE ---------------- */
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

      // set token first
      set({
        token,
        profileFetched: false,
      });

      // fetch profile
      await get().fetchVendorProfile();

      set({
        hydrated: true,
        profileFetched: true,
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

  /* ---------------- SEND OTP ---------------- */
  sendOtp: async (phone) => {
    try {
      set({ authLoading: true });

      const res = await authApi.loginOrRegister({
        mobile_number: phone,
      });

      set({
        isRegistered: res.isRegistered ?? null,
        authLoading: false,
      });

      return res;
    } catch (e) {
      set({
        authLoading: false,
        otpSessionId: null,
      });
      throw e;
    }
  },

  /* ---------------- VERIFY OTP ---------------- */
  verifyOtp: async ({ phone, otp, fcm_token, sessionId }) => {
    const { isRegistered, otpSessionId } = get();

    try {
      set({ authLoading: true });

      const res = await authApi.verifyOtp({
        mobile_number: phone,
        otp,
        fcm_token,
        sessionId: sessionId,
        isRegistered: !!isRegistered,
      });

      // ✅ save token
      await saveToken(res.token);

      // ✅ update global state
      set({
        token: res.token,
        user: res.agent,
        profileFetched: true,
        authLoading: false,
      });

      return res;
    } catch (e) {
      set({ authLoading: false });
      throw e;
    }
  },

  /* ---------------- SET AUTH ---------------- */
  setAuth: async ({ user, token }) => {
    await saveToken(token);

    set({
      user,
      token,
      profileFetched: true,
    });
  },

  /* ---------------- LOGOUT ---------------- */
  logout: async () => {
    try {
      await removeToken();
      await clearBranch();
      disconnectVendorSocket();
      set({
        token: null,
        user: null,
        isRegistered: null,
        hydrated: true,
        profileFetched: false,
        authLoading: false,
        profileLoading: false,
        otpSessionId: null,
      });
    } catch (e) {
      console.log("Logout error:", e);
    }
  },
}));
