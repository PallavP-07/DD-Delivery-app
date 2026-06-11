import { io, Socket } from "socket.io-client";

let socket = null;

/* ================= STATUS NORMALIZER ================= */

const normalizeStatus = (status) => {
  switch (status) {
    case "PLACED":
      return "pending";
    case "ACCEPTED":
      return "accepted";
    case "READY":
      return "ready";
    case "PICKED_UP":
      return "picked_up";
    case "DELIVERED":
      return "delivered";
    default:
      return status;
  }
};

/* ================= CONNECT ================= */

export const connectUserSocket = (userId: string, orders = []) => {
  if (socket?.connected) return socket;

  socket = io("https://dd-backend.webiknows.cloud", {
    transports: ["websocket", "polling"],
    path: "/socket.io/",
    reconnection: true,
    reconnectionAttempts: Infinity,
  });

  socket.on("connect", () => {
    console.log("🟢 User connected:", socket?.id);

    socket?.emit("register", {
      userId: Number(userId),
      role: "user",
    });

    // 🔥 join all active orders
    orders.forEach((order: any) => {
      socket?.emit("joinOrder", { orderId: order.orderId });
    });
  });

  return socket;
};

/* ================= EVENTS ================= */

export const subscribeUserEvents = (handlers: any) => {
  if (!socket) return;

  socket.off("STATUS_UPDATE");
  socket.on("STATUS_UPDATE", (data) => {
    handlers.onStatusUpdate?.({
      orderId: data.orderId,
      status: normalizeStatus(data.status),
    });
  });

  socket.off("DELIVERY_ASSIGNED");
  socket.on("DELIVERY_ASSIGNED", (data) => {
    handlers.onDeliveryAssigned?.(data);
  });

  socket.off("DELIVERY_LOCATION_UPDATE");
  socket.on("DELIVERY_LOCATION_UPDATE", (coords) => {
    handlers.onLocationUpdate?.(coords);
  });
};

/* ================= DISCONNECT ================= */

export const disconnectUserSocket = () => {
  socket?.off("STATUS_UPDATE");
  socket?.off("DELIVERY_ASSIGNED");
  socket?.off("DELIVERY_LOCATION_UPDATE");

  socket?.disconnect();
  socket = null;
};

import { useEffect } from "react";
import {
  connectUserSocket,
  subscribeUserEvents,
  disconnectUserSocket,
} from "./userSocket";

export const useUserSocket = (userId, orders, handlers) => {
  useEffect(() => {
    if (!userId) return;

    connectUserSocket(userId, orders);
    subscribeUserEvents(handlers);

    return () => disconnectUserSocket();
  }, [userId]);
};
// =========react js web part=============


import { io } from "socket.io-client";

let socket = null;

/* ================= CONNECT ================= */

export const connectUserSocket = (userId, orders = []) => {
  if (socket?.connected) return socket;

  socket = io("https://dd-backend.webiknows.cloud", {
    transports: ["websocket", "polling"],
    path: "/socket.io/",
    reconnection: true,
    reconnectionAttempts: Infinity,
  });

  socket.on("connect", () => {
    console.log("🟢 User connected:", socket.id);

    socket.emit("register", {
      userId: Number(userId),
      role: "user",
    });

    orders.forEach((order) => {
      socket.emit("joinOrder", { orderId: order.orderId });
    });
  });

  return socket;
};

/* ================= EVENTS ================= */

export const listenUserEvents = (store) => {
  socket?.off("STATUS_UPDATE");
  socket?.on("STATUS_UPDATE", (data) => {
    store.updateStatus(data.orderId, data.status);
  });

  socket?.off("DELIVERY_ASSIGNED");
  socket?.on("DELIVERY_ASSIGNED", (data) => {
    store.updateDelivery(data.orderId, data.delivery);
  });

  socket?.off("DELIVERY_LOCATION_UPDATE");
  socket?.on("DELIVERY_LOCATION_UPDATE", (coords) => {
    store.updateLiveLocation(coords);
  });
};

/* ================= DISCONNECT ================= */

export const disconnectUserSocket = () => {
  socket?.off("STATUS_UPDATE");
  socket?.off("DELIVERY_ASSIGNED");
  socket?.off("DELIVERY_LOCATION_UPDATE");

  socket?.disconnect();
  socket = null;
};


import { useEffect } from "react";
import {
  connectUserSocket,
  listenUserEvents,
  disconnectUserSocket,
} from "./userSocket";
import { useOrderStore } from "@/store/orderStore";

export const useUserSocket = (userId) => {
  const store = useOrderStore();

  useEffect(() => {
    if (!userId) return;

    connectUserSocket(userId, store.orders);
    listenUserEvents(store);

    return () => disconnectUserSocket();
  }, [userId]);
};