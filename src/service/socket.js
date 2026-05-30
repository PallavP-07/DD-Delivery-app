import { io } from "socket.io-client";
import { useEffect } from "react";
import { useDeliveryStore } from "../store/orderStore";
import { formatOrder } from "../utils/formatNewOrder";
import { startOrderAlert } from "./orderSound";

/* ================= GLOBAL ================= */

let socket = null;

/* ================= STATUS ================= */

const mapSocketStatus = (status) => {
  switch (status) {
    case "PICKED_UP":
      return "picked_up"; // ✅ FIX
    case "DELIVERED":
      return "delivered";
    case "ON_WAY":
      return "on_way"; // add this too
    default:
      return null;
  }
};

/* ================= CONNECT ================= */

export const connectDeliverySocket = (agentId) => {
  if (socket?.connected) return socket;

  socket = io("https://dd-backend.webiknows.cloud", {
    transports: ["websocket", "polling"],
    path: "/socket.io/",
    reconnection: true,
  });

  /* ================= CONNECT ================= */

  socket.on("connect", () => {
    console.log("🟢 Connected:", socket.id);

    socket.emit("register", {
      userId: Number(agentId),
      role: "delivery",
    });

    socket.emit("agentOnline", {
      agentId: Number(agentId),
    });
  });

  /* ================= NEW ORDER ================= */

  socket.off("DELIVERY_REQUEST");
  socket.on("DELIVERY_REQUEST", (order) => {
    console.log("📦 New delivery request:", order);

    const store = useDeliveryStore.getState();
    const formatted = formatOrder(order);
    store.upsertPendingOrder(formatted);
    store.openSheet();
  });

  /* ================= STATUS UPDATE ================= */

  socket.off("STATUS_UPDATE");
  socket.on("STATUS_UPDATE", (data) => {
    console.log("📦 Status update:", data);

    const store = useDeliveryStore.getState();

    const status = mapSocketStatus(data.status);

    if (status) {
      store.updateOrderStatus(data.orderId, status);
    }

    if (status === "delivered") {
      setTimeout(() => {
        store.removeOrder(data.orderId);
      }, 3000);
    }
  });

  return socket;
};

/* ================= DISCONNECT ================= */

export const disconnectDeliverySocket = () => {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
};
export const getDeliverySocket = () => socket;
/* ================= HOOK ================= */

export const useDeliverySocket = (agentId, isOnline) => {
  useEffect(() => {
    if (!agentId || !isOnline) return;

    connectDeliverySocket(agentId);

    return () => disconnectDeliverySocket();
  }, [agentId, isOnline]);
};
