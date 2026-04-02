import api from "./client";
import { ENDPOINTS } from "@/constants/endpoints";

export const authApi = {
  loginOrRegister: (data) => api.post(ENDPOINTS.AUTH.LOGIN_OR_REGISTER, data),

  verifyOtp: (data) => api.post(ENDPOINTS.AUTH.VERIFY_OTP, data),

  acceptTerms: (data) => api.post(ENDPOINTS.AUTH.ACCEPT_TERMS, data),

  getTerms: (id) => api.get(ENDPOINTS.AUTH.GET_TERMS(id)),

  setPreferredArea: (data) => api.post(ENDPOINTS.AUTH.SET_PREFERRED_AREA, data),
};
