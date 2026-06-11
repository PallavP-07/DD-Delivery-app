import { create } from "zustand";
import { onboardingApi } from "../api/onboard.api";
import { useAuthStore } from "./authStore";

export const useOnboardingStore = create((set, get) => ({
  /* ================= STATE ================= */
  loading: false,
  error: null,
  documentFiles: {
    aadharFront: null,
    aadharBack: null,
    pan: null,
    license: null,
    selfie: null,
  },
  selection: {},
  address: null,
  setAddress: (data) => set({ address: data }),

  setSelection: (data) =>
    set((state) => ({
      selection: typeof data === "function" ? data(state.selection) : data,
    })),

  resetSelection: () => set({ selection: {} }),
  setDocumentFile: (key, file) =>
    set((state) => ({
      documentFiles: {
        ...state.documentFiles,
        [key]: file,
      },
    })),

  resetDocumentFiles: () =>
    set({
      documentFiles: {
        aadharFront: null,
        aadharBack: null,
        pan: null,
        license: null,
        selfie: null,
      },
    }),
  /* ================= COMMON HANDLER ================= */
  handleRequest: async (apiCall) => {
    try {
      set({ loading: true, error: null });

      const res = await apiCall();

      // 🔥 refresh global app state
      const refresh = useAuthStore.getState().refreshAppStatus;
      await refresh();

      set({ loading: false });

      return res;
    } catch (error) {
      console.log("Onboarding Error:", error);

      set({
        loading: false,
        error: error?.response?.data?.message || "Something went wrong",
      });

      throw error;
    }
  },

  /* ================= BASIC INFO ================= */
  submitBasicInfo: async (data) => {
    return get().handleRequest(() => onboardingApi.basicInfo(data));
  },

  /* ================= DOCUMENTS ================= */
  uploadDocuments: async (formData) => {
    try {
      set({ loading: true });

      const res = await onboardingApi.uploadDocuments(formData);

      const refresh = useAuthStore.getState().refreshAppStatus;
      await refresh();

      set({ loading: false });

      return res;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  /* ================= VEHICLE ================= */
  submitVehicleDetails: async (data) => {
    return get().handleRequest(() => onboardingApi.vehicleDetails(data));
  },

  /* ================= BANK ================= */
  submitBankDetails: async (data) => {
    return get().handleRequest(() => onboardingApi.bankDetails(data));
  },

  /* ================= EMERGENCY ================= */
  submitEmergencyContacts: async (data) => {
    return get().handleRequest(() => onboardingApi.emergencyContact(data));
  },

  /* ================= DELIVERY KIT ================= */
  submitDeliveryKit: async (data) => {
    return get().handleRequest(() => onboardingApi.deliveryKit(data));
  },

  submitDeliveryKitAddress: async (data) => {
    console.log(data);
    return get().handleRequest(() => onboardingApi.deliveryKitAddress(data));
  },
  /* ================= RESET ================= */
  resetOnboarding: () => {
    set({
      loading: false,
      error: null,
    });
  },
}));
