import { create } from "zustand";
import { storage } from "../utils/storage";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthReady: false,

  setAuth: async ({ user, token }) => {
    await storage.setToken(token);
    set({ user, token });
  },
  hydrate: async () => {
    const token = await storage.getToken();

    if (token) {
      set({ token });
    }

    set({ isAuthReady: true });
  },
  logout: async () => {
    await storage.removeToken();
    set({ user: null, token: null });
  },
}));
