const BASE = "/api/delivery";

export const ENDPOINTS = {
  AUTH: {
    LOGIN_OR_REGISTER: `${BASE}/login-or-register`,
    VERIFY_OTP: `${BASE}/verify-otp`,
    ACCEPT_TERMS: `${BASE}/accept-terms`,
    GET_TERMS: (id) => `${BASE}/accept-terms/${id}`,
    GET_PREFERRED_AREA: `/api/admin/delivery-zones`,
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
    DELIVERY_KIT_ADDRESS: `${BASE}/agent/delivery-kit-address`,
  },

  ORDERS: {
    DECISION: `${BASE}/order-desition`,
    ASSIGNED: `${BASE}/order-assign`,
    PICKUP: `${BASE}/order-pickup`,
    DELIVERED: `${BASE}/order-delivered`,
    ACTIVE: `${BASE}/active-order`,
    DASHBOARD: `${BASE}/agent-dashboard`,
    TOGGLE_ONLINE: `${BASE}/agent/online-offline`,
    ORDER_FEEDBACK: `${BASE}/feedback`,
  },

  DASHBOARD: {
    AGENT_DASHBOARD: `${BASE}/agent-dashboard`, // ✅ moved here (cleaner)
  },

  AGENT: {
    TOGGLE_ONLINE: `${BASE}/agent/online-offline`,
    UPDATE_CURRENT_LOCATION: `${BASE}/location`,
  },

  PROFILE: {
    GET_PROFILE: `${BASE}/agent/profile`,
    ADD_INSURANCE: `${BASE}/health-insurance`,
  },
  NOTIFICATIONS: {
    UPDATE_FCM_TOKEN: `${BASE}/fcm-token`,
    DELETE_FCM_TOKEN: `${BASE}/fcm-token`,
  },

  WALLET: {
    AGENT_WALLET: `${BASE}/agent-wallet`,
    WITHDRAW: `${BASE}/wallet/withdraw`,
    WITHDRAW_HISTORY: `${BASE}/wallet/withdraw/history`,

    DEPOSIT: `${BASE}/wallet/deposit`,
    VERIFY_DEPOSIT: `${BASE}/wallet/deposit/verify`,
    DEPOSIT_HISTORY: `${BASE}/wallet/deposit/history`,
  },

  HISTORY: {
    ORDER_HISTORY: `${BASE}/order-history`,
    COD_ORDER_HISTORY: `${BASE}/cod/order-history`,
    TIP_ORDER_HISTORY: `${BASE}/tip/order-history`,
  },

  GIGS: {
    GET_SLOTS: (date, status = "active") =>
      `/api/gigs/slots?date=${date}&status=${status}`,

    BOOK_SLOT: (id) => `/api/gigs/slots/${id}/book`,

    CANCEL_SLOT: (id) => `/api/gigs/bookings/${id}`,

    MY_BOOKINGS: `/api/gigs/my-bookings`,
  },

  SOS: {
    RAISE_REQUEST: `${BASE}/agent/sos`,
  },
  TIFFIN_ORDERS: {
    TIFFIN_ASSIGNED: `${BASE}/tiffin-assigned-orders`,

    TIFFIN_PICKUP: `${BASE}/tiffin-order-pickup`,

    TIFFIN_DELIVERED: `${BASE}/tiffin-order-delivered`,
  },
  INCENTIVES_FLOW: {
    GET_INCENTIVE: `${BASE}/incentives`,
    CLAIM_INCENTIVE: `${BASE}/incentives/claim`,
  },
  GET_APP_VERSION: "/api/app-versions?app_for=rider",
  GET_NOTIFICATION_STATUS: `/api/notification/mute-status/delivery`,
  UPDATE_NOTIFICATION_STATUS: `/api/notification/mute/delivery`,
  PAYOUTS: {
    GET_PAYOUT_LIST: `${BASE}/delivery-agent-payouts`,
    GET_PAYOUT_DETAILS_ID: (id) =>
      `${BASE}/delivery-agent-payouts/${id}/transactions`,
  },
};
