// import { create } from "zustand";
// import { notificationApi } from "@/api/notificationApi";

// export const useNotificationStore = create((set) => ({
//   notifications: [],
//   selectedNotification: null,
//   loading: false,

//   /* ================= GET ALL ================= */
//   getNotifications: async () => {
//     try {
//       set({ loading: true });

//       const res = await notificationApi.getNotifications();
//       set({
//         notifications: Array.isArray(res?.data?.data) ? res.data.data : [],
//         loading: false,
//       });
//     } catch (e) {
//       console.log("ERROR:", e);
//       set({
//         notifications: [],
//         loading: false,
//       });
//     }
//   },
//   /* ================= GET BY ID ================= */

//   getNotificationById: async (id) => {
//     try {
//       set({ loading: true });

//       const res = await notificationApi.getNotificationById(id);

//       set({
//         selectedNotification: res.data,
//         loading: false,
//       });
//     } catch (e) {
//       set({
//         selectedNotification: null,
//         loading: false,
//       });
//     }
//   },

//   /* ================= MARK AS READ ================= */

//   markAsRead: async (id) => {
//     try {
//       await notificationApi.markAsRead(id);

//       set((state) => ({
//         notifications: state.notifications.map((item) =>
//           item.id === id ? { ...item, is_read: true } : item,
//         ),
//       }));
//     } catch (e) {
//       throw e;
//     }
//   },

//   /* ================= DELETE ================= */

//   deleteNotification: async (id) => {
//     try {
//       await notificationApi.deleteNotification(id);

//       set((state) => ({
//         notifications: state.notifications.filter((item) => item.id !== id),
//       }));
//     } catch (e) {
//       throw e;
//     }
//   },
//   deleteFCMToken: async () => {
//     try {
//       await notificationApi.deleteToken();
//     } catch (e) {
//       console.log("Delete FCM token failed:", e);
//       throw e;
//     }
//   },
//   /* ================= FCM TOKEN ================= */

//   updateFcmToken: async (payload) => {
//     try {
//       set({ loading: true });

//       await notificationApi.updateFcmToken(payload);

//       set({ loading: false });
//     } catch (e) {
//       set({ loading: false });
//       throw e;
//     }
//   },

//   /* ================= SEND NOTIFICATION ================= */

//   sendFirebaseNotification: async (payload) => {
//     try {
//       set({ loading: true });

//       await notificationApi.sendFirebaseNotification(payload);

//       set({ loading: false });
//     } catch (e) {
//       set({ loading: false });
//       throw e;
//     }
//   },

//   /* ================= RESET ================= */

//   reset: () =>
//     set({
//       notifications: [],
//       selectedNotification: null,
//       loading: false,
//     }),
// }));
