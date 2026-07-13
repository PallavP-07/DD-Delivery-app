import { io } from "socket.io-client";
import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { useDeliveryStore } from "../store/orderStore";
import { formatOrder } from "../utils/formatNewOrder";
import { startOrderAlert } from "./orderSound";
import { useLocationStore } from "../store/locationStore";

/* ============================================================
   GLOBALS
============================================================ */

let socket = null;

// Active order rooms joined by this rider
const currentOrderIds = new Set();
const { currentLocation } = useLocationStore.getState();
/* ============================================================
   STATUS MAPPER
============================================================ */

const mapSocketStatus = (status) => {
  switch (status) {
    case "PICKED_UP":
      return "picked_up";

    case "ON_WAY":
      return "on_way";

    case "DELIVERED":
      return "delivered";

    default:
      return null;
  }
};

/* ============================================================
   SOCKET CONNECT
   Called once after rider login.
============================================================ */

export const connectDeliverySocket = () => {
  if (socket) return socket;

  const token = useAuthStore.getState().token;

  socket = io("https://dd-backend.webiknows.cloud", {
    auth: {
      token,
    },

    transports: ["websocket", "polling"],
    path: "/socket.io/",
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    randomizationFactor: 0.5,
    timeout: 15000,
  });

  registerEvents();

  return socket;
};

/* ============================================================
   REGISTER ALL SOCKET EVENTS
============================================================ */

const registerEvents = () => {
  if (!socket) return;

  /* ---------- CONNECT ---------- */

  socket.off("connect");

  socket.on("connect", () => {
    console.log("🟢 Rider Connected:", socket.id);

    // Mark rider online
    socket.emit("agentOnline", {
      latitude: currentLocation?.latitude,
      longitude: currentLocation?.longitude,
    });

    // Rejoin active orders after reconnect
    currentOrderIds.forEach((orderId) => {
      joinOrder(orderId);
    });
  });

  /* ---------- RECONNECT ---------- */

  socket.io.off("reconnect");

  socket.io.on("reconnect", () => {
    console.log("🟢 Rider Reconnected");

    socket.emit("agentOnline", {
      latitude: currentLocation?.latitude,
      longitude: currentLocation?.longitude,
    });
    currentOrderIds.forEach((orderId) => {
      joinOrder(orderId);
    });
  });

  /* ---------- CONNECT ERROR ---------- */

  socket.off("connect_error");

  socket.on("connect_error", (err) => {
    console.log("❌ Socket Error:", err.message);
  });

  /* ---------- DISCONNECT ---------- */

  socket.off("disconnect");

  socket.on("disconnect", (reason) => {
    console.log("🔴 Rider Disconnected:", reason);
  });

  /* ============================================================
     DELIVERY REQUEST
     New order received from backend.
  ============================================================ */

  socket.off("DELIVERY_REQUEST");

  socket.on("DELIVERY_REQUEST", (order) => {
    console.log("📦 DELIVERY_REQUEST", order);

    const store = useDeliveryStore.getState();

    const formatted = formatOrder(order);

    store.upsertPendingOrder(formatted);

    store.openSheet();

    // startOrderAlert(); // enable later if required
  });

  /* ============================================================
     STATUS UPDATE
     Sync rider order status.
  ============================================================ */

  socket.off("STATUS_UPDATE");

  socket.on("STATUS_UPDATE", (data) => {
    console.log("📦 STATUS_UPDATE", data);

    const store = useDeliveryStore.getState();

    const status = mapSocketStatus(data.status);

    if (!status) return;

    store.updateOrderStatus(data.orderId, status);

    if (status === "delivered") {
      leaveOrder(data.orderId);

      setTimeout(() => {
        store.removeOrder(data.orderId);
      }, 3000);
    }
  });

  /* ============================================================
     REMOVE ORDER
     Another rider accepted first.
  ============================================================ */

  socket.off("REMOVE_ORDER");

  socket.on("REMOVE_ORDER", ({ orderId }) => {
    console.log("❌ REMOVE_ORDER", orderId);

    currentOrderIds.delete(orderId);

    useDeliveryStore.getState().removePendingOrder?.(orderId);
  });

  /* ============================================================
     DELIVERY ASSIGNED
  ============================================================ */

  socket.off("DELIVERY_ASSIGNED");

  socket.on("DELIVERY_ASSIGNED", (data) => {
    console.log("🚚 DELIVERY_ASSIGNED", data);

    useDeliveryStore
      .getState()
      .updateOrderDelivery?.(data.orderId, data.delivery);
  });
};

/* ============================================================
   JOIN ORDER ROOM

   Call immediately after rider accepts an order.
============================================================ */

export const joinOrder = (orderId) => {
  if (!socket?.connected || !orderId) return;

  if (!currentOrderIds.has(orderId)) {
    currentOrderIds.add(orderId);
  }

  socket.emit("joinOrder", { orderId });

  console.log("📦 Joined order room:", orderId);
};

/* ============================================================
   LEAVE ORDER

   Call after delivery completed/cancelled.
============================================================ */

export const leaveOrder = (orderId) => {
  currentOrderIds.delete(Number(orderId));

  socket?.emit("leaveOrder", {
    orderId: Number(orderId),
  });
};

/* ============================================================
   LIVE LOCATION

   Call every GPS update.

   Example:
   sendLocationUpdate(orderId,lat,lng)
============================================================ */

export const sendLocationUpdate = (orderId, latitude, longitude) => {
  if (!socket?.connected) return;
  console.log(`📡 Emitting location to order_${orderId}`, latitude, longitude);
  socket.emit("LOCATION_UPDATE", {
    orderId,
    latitude,
    longitude,
  });
};

/* ============================================================
   GET SOCKET INSTANCE
============================================================ */

export const getDeliverySocket = () => socket;

/* ============================================================
   DISCONNECT

   Call ONLY on logout.
============================================================ */

export const disconnectDeliverySocket = () => {
  if (!socket) return;

  console.log("🔴 Disconnect Delivery Socket");

  currentOrderIds.clear();

  socket.removeAllListeners();

  socket.disconnect();

  socket = null;
};

/* ============================================================
   HOOK

   Call once after login.

   Example:
   useDeliverySocket(isOnline)
============================================================ */

export const useDeliverySocket = (isOnline) => {
  useEffect(() => {
    if (!isOnline) return;

    connectDeliverySocket();
  }, [isOnline]);
};
