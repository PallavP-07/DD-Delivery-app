import { io, Socket } from "socket.io-client";

import { useOrderStore } from "@/store/orderStore";
import { useEffect } from "react";

let socket: Socket | null = null;

export const connectVendorSocket = (vendorId: string, branchId: string) => {
  if (socket?.connected) {
    console.log("🔄 Socket already connected:", socket.id);
    return socket;
  }
  socket = io("https://dd-backend.webiknows.cloud", {
       transports: ['websocket', 'polling'],  // ✅ BOTH transports
    upgrade: true,
    timeout: 15000,
    path: '/socket.io/',
    secure: true,
    reconnection: true,
    reconnectionAttempts: 5,        // ✅ Don't spam infinite
    reconnectionDelay: 1000,
    randomizationFactor: 0.5,
    forceNew: false,

  });

  /* ================= CONNECT ================= */

  socket.on("connect", () => {
    console.log("🟢 Connected:", socket?.id);

    const vendorNumber = Number(vendorId);
    const branchNumber = Number(branchId);
    socket?.emit("register", {
      userId: vendorNumber,
      role: "vendor",
    });

    if (!branchNumber) {
      console.warn("❌ Invalid branchId");
      return;
    }

    socket?.emit("joinBranch", {
      branchId: branchNumber,
    });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Vendor socket disconnected");
  });
  socket.on("connect_error", (err) => {
    console.log("❌ Connect error:", err.message);
  });

  socket.on("error", (err) => {
    console.log("❌ Socket error:", err);
  });
  socket.on("NEW_ORDER", async (order) => {
    console.log("🆕 New order received", order);
    // useOrderStore.getState().addOrder(order);
    useOrderStore.getState().upsertOrder(order);
  });

  socket.on("STATUS_UPDATE", (order) => {
    // useOrderStore.getState().updateOrderStatus(orderId, status);
    useOrderStore.getState().upsertOrder(order);
  });

  socket.on("DELIVERY_ASSIGNED", (data) => {
    console.log("Delivery Assigned:", data);

    const normalizedDelivery = {
      id: data.delivery.id,
      name: data.delivery.name,
      phone: data.delivery.phone,
      vehicle: data.delivery.vehicle,
    };

    // useOrderStore
    //   .getState()
    //   .updateOrderDelivery(data.orderId, normalizedDelivery);
  });
};

export const disconnectVendorSocket = () => {
  console.log("🔴 Disconnecting vendor socket...");
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
};


export const useSocketConnection = (vendorId: string, branchId: string) => {
  useEffect(() => {
    const sock = connectVendorSocket(vendorId, branchId);
    return () => disconnectVendorSocket();
  }, [vendorId, branchId]);
};