import api from "./client";
import { ENDPOINTS } from "./endpoints";

export const gigsApi = {
  getSlots: (date, status = "active") =>
    api.get(ENDPOINTS.GIGS.GET_SLOTS(date, status)),

  bookSlot: (slotId) => api.post(ENDPOINTS.GIGS.BOOK_SLOT(slotId)),

  cancelSlot: (slotId) => api.delete(ENDPOINTS.GIGS.CANCEL_SLOT(slotId)),

  getMyBookings: () => api.get(ENDPOINTS.GIGS.MY_BOOKINGS),
};
