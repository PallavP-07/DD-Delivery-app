import { create } from "zustand";
import { authApi } from "../api/auth.api";
import {
  setToken,
getToken,
removeToken
} from "../utils/storage";
import { disconnectVendorSocket } from "../service/socket";

export const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  authLoading: false,
  hydrated: false,
  otpSessionId: null,
  isRegistered: null,
  profileFetched: false,

  /* ---------------- AUTH READY ---------------- */
  isAuthReady: () => {
    const { hydrated, token, profileFetched } = get();
    if (!hydrated) return false;
    if (!token) return true;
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
      set({
        token,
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
      console.log(e)
      set({
        authLoading: false,
      });
      throw e;
    }
  },

  /* ---------------- VERIFY OTP ---------------- */
  verifyOtp: async (payload) => {
    try {
      set({ authLoading: true });
      const res = await authApi.verifyOtp(payload);
      console.log(res)
      // ✅ save token
      await setToken(res.token);
      set({
        token: res.token,
        user: res?.agent,
        profileFetched: true,
        authLoading: false,
      });
      return res;
    } catch (e) {
       console.log(e)
      set({ authLoading: false });
      throw e;
    }
  },
  /* ---------------- LOGOUT ---------------- */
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
        authLoading: false,
      });
    } catch (e) {
      console.log("Logout error:", e);
    }
  },
}));
