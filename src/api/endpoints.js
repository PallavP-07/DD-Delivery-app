const BASE = "/api/delivery";

export const ENDPOINTS = {
  AUTH: {
    LOGIN_OR_REGISTER: `${BASE}/login-or-register`,
    VERIFY_OTP: `${BASE}/verify-otp`,
    ACCEPT_TERMS: `${BASE}/accept-terms`,
    GET_TERMS: (id) => `${BASE}/accept-terms/${id}`,
    SET_PREFERRED_AREA: `${BASE}/preferred-area`,
    GET_STATUS_ONBOARD: `${BASE}/agent/onboard-status`,
  },

  ONBOARDING: {
    BASIC_INFO: `${BASE}/info-setup`,
    DOCUMENT_VERIFICATION: `${BASE}/document-verification`,
    VEHICLE_DETAILS: `${BASE}/vehicle-documentation`,
    EMERGENCY_CONTACT: `${BASE}/emergency-details`,
    BANK_DETAILS: `${BASE}/bank-payment-setup`,
    DELIVERY_KIT: `${BASE}/agent/delivery-kit`,
  DELIVERY_KIT_ADDRESS:`${BASE}/agent/delivery-kit-address`
  },

  ORDERS: {
    DECISION: `${BASE}/order-decision`,
    ASSIGNED: `${BASE}/order-assign`,
    PICKUP: `${BASE}/order-pickup`,
    DELIVERED: `${BASE}/order-delivered`,
    ACTIVE: `${BASE}/active-order`,
    DASHBOARD: `${BASE}/agent-dashboard`,
    TOGGLE_ONLINE: `${BASE}/agent/online-offline`,
  },

  DASHBOARD: {
    AGENT_DASHBOARD: `${BASE}/agent-dashboard`, // ✅ moved here (cleaner)
  },

  AGENT: {
    TOGGLE_ONLINE: `${BASE}/agent/online-offline`, // ✅ PUT
  },

  PROFILE: {
    GET_PROFILE: `${BASE}/agent/profile`,
  },

  WALLET: {
    // future endpoints
  },
};
