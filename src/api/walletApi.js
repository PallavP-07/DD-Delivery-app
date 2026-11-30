import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const walletApi = {
  getWallet: () => api.get(ENDPOINTS.WALLET.AGENT_WALLET),

  withdraw: (data) => api.post(ENDPOINTS.WALLET.WITHDRAW, data),

  getWithdrawHistory: () => api.get(ENDPOINTS.WALLET.WITHDRAW_HISTORY),

  deposit: (data) => api.post(ENDPOINTS.WALLET.DEPOSIT, data),

  verifyDeposit: (data) => api.post(ENDPOINTS.WALLET.VERIFY_DEPOSIT, data),
  getDepositHistory: () => api.get(ENDPOINTS.WALLET.DEPOSIT_HISTORY),
};

export const payoutApi = {
  getPayoutList: (params = {}) =>
    api.get(ENDPOINTS.PAYOUTS.GET_PAYOUT_LIST, { params }),

  getPayoutDetails: (id) =>
    api.get(ENDPOINTS.PAYOUTS.GET_PAYOUT_DETAILS_ID(id)),
};
