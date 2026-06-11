import api from "./client";
import { ENDPOINTS } from "./endpoints";

export const incentiveApi = {
  getIncentives: () => api.get(ENDPOINTS.INCENTIVES_FLOW.GET_INCENTIVE),
  claimIncentive: (id) => api.post(ENDPOINTS.INCENTIVES_FLOW.CLAIM_INCENTIVE),
};
