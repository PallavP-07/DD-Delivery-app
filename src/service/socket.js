import { io } from "socket.io-client";

/* ================= GLOBAL ================= */

let socket = null;
let locationInterval = null;
let activeOrders = [];

/* ================= CONNECT ================= */

export const connectDeliverySocket = (agentId, getLocation) => {
  if (socket?.connected) {
    console.log("🔄 Socket already connected:", socket.id);
    return socket;
  }

  socket = io("https://dd-backend.webiknows.cloud", {
    transports: ["websocket"],
    path: "/socket.io/",
    reconnection: true,
    reconnectionAttempts: 5,
    timeout: 15000,
  });

  socket.on("connect", () => {
    console.log("🟢 Connected:", socket.id);

    const loc = getLocation?.();

    socket.emit("register", {
      userId: Number(agentId),
      role: "delivery",
    });

    socket.emit("agentOnline", {
      agentId: Number(agentId),
      status: "available",
      latitude: loc?.latitude || 0,
      longitude: loc?.longitude || 0,
    });

    // 🔥 start live tracking
    startLocationTracking(agentId, getLocation);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Disconnected");
    stopLocationTracking();
  });

  socket.on("connect_error", (err) => {
    console.log("❌ Connect error:", err.message);
  });

  socket.on("error", (err) => {
    console.log("❌ Socket error:", err);
  });

  /* ================= SOCKET EVENTS ================= */

  // 🆕 New order
  socket.on("ORDER_ASSIGNED", (order) => {
    console.log("📦 Order Assigned:", order);

    if (canAcceptMoreOrders()) {
      // you can auto add or show UI
    } else {
      console.log("❌ Max order limit reached");
    }
  });

  // 🔄 Order update
  socket.on("ORDER_UPDATED", (order) => {
    console.log("🔄 Order Updated:", order);
  });

  return socket;
};

/* ================= LOCATION ================= */

const startLocationTracking = (agentId, getLocation) => {
  stopLocationTracking(); // prevent duplicate

  locationInterval = setInterval(() => {
    const loc = getLocation?.();

    if (socket?.connected && loc) {
      socket.emit("locationUpdate", {
        agentId: Number(agentId),
        latitude: loc.latitude,
        longitude: loc.longitude,
      });
    }
  }, 5000); // every 5 sec
};

const stopLocationTracking = () => {
  if (locationInterval) {
    clearInterval(locationInterval);
    locationInterval = null;
  }
};

/* ================= AGENT STATUS ================= */

export const updateAgentStatus = (agentId, status) => {
  socket?.emit("agentStatus", {
    agentId: Number(agentId),
    status, // "available" | "busy"
  });
};

/* ================= ORDER FLOW ================= */

export const acceptOrder = (agentId, orderId) => {
  if (!canAcceptMoreOrders()) {
    console.log("❌ Cannot accept more than 3 orders");
    return;
  }

  socket?.emit("acceptOrder", {
    agentId: Number(agentId),
    orderId,
  });

  addActiveOrder(orderId);
  updateAgentStatus(agentId, "busy");
};

export const reachRestaurant = (orderId) => {
  socket?.emit("orderStatusUpdate", {
    orderId,
    status: "ARRIVED_AT_RESTAURANT",
  });
};

export const pickupOrder = (orderId) => {
  socket?.emit("orderStatusUpdate", {
    orderId,
    status: "PICKED_UP",
  });
};

export const startDelivery = (orderId) => {
  socket?.emit("orderStatusUpdate", {
    orderId,
    status: "OUT_FOR_DELIVERY",
  });
};

export const completeDelivery = (agentId, orderId) => {
  socket?.emit("orderStatusUpdate", {
    orderId,
    status: "DELIVERED",
  });

  removeActiveOrder(orderId);

  if (activeOrders.length === 0) {
    updateAgentStatus(agentId, "available");
  }
};

/* ================= MULTI ORDER ================= */

const canAcceptMoreOrders = () => {
  return activeOrders.length < 3;
};

const addActiveOrder = (orderId) => {
  if (!activeOrders.includes(orderId)) {
    activeOrders.push(orderId);
  }
};

const removeActiveOrder = (orderId) => {
  activeOrders = activeOrders.filter((id) => id !== orderId);
};

/* ================= DISCONNECT ================= */

export const disconnectDeliverySocket = () => {
  console.log("🔴 Disconnecting...");

  stopLocationTracking();

  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
};

/* ================= HOOK ================= */

import { useEffect } from "react";

export const useDeliverySocket = (agentId, getLocation) => {
  useEffect(() => {
    if (!agentId) return;

    connectDeliverySocket(agentId, getLocation);

    return () => {
      disconnectDeliverySocket();
    };
  }, [agentId]);
};
