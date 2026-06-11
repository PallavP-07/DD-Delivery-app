import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const onboardingApi = {
  /* ---------------- BASIC INFO ---------------- */
  basicInfo: (data) =>
    api.post(ENDPOINTS.ONBOARDING.BASIC_INFO, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  /* ---------------- DOCUMENT VERIFICATION ---------------- */
  uploadDocuments: (data) =>
    api.post(ENDPOINTS.ONBOARDING.DOCUMENT_VERIFICATION, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  /* ---------------- VEHICLE DETAILS ---------------- */
  vehicleDetails: (data) =>
    api.post(ENDPOINTS.ONBOARDING.VEHICLE_DETAILS, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  /* ---------------- BANK DETAILS ---------------- */
  bankDetails: (data) => api.post(ENDPOINTS.ONBOARDING.BANK_DETAILS, data),

  /* ---------------- EMERGENCY CONTACT ---------------- */
  emergencyContact: (data) =>
    api.post(ENDPOINTS.ONBOARDING.EMERGENCY_CONTACT, data),

  /* ---------------- DELIVERY KIT ---------------- */
  deliveryKit: (data) => api.post(ENDPOINTS.ONBOARDING.DELIVERY_KIT, data),
  deliveryKitAddress:(data)=> api.post(ENDPOINTS.ONBOARDING.DELIVERY_KIT_ADDRESS,data),
};
