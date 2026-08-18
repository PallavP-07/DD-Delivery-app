import { useEffect } from "react";
import { useDeliverySocket, sendLocationUpdate } from "../service/socket";

import { useDeliveryStore } from "../store/orderStore";
import { useLocationStore } from "../store/locationStore";
import { useAgentStore } from "../store/agentStore";

export default function TrackingManager() {
  const profile = useAgentStore((s) => s.profile);

  const activeOrders = useDeliveryStore((s) => s.activeOrders);

  const currentLocation = useLocationStore((s) => s.currentLocation);

  const isOnline = profile?.is_online === 1;

  /* =====================================================
     SOCKET CONNECTION
  ===================================================== */

  useDeliverySocket(isOnline && !!profile?.id);

  /* =====================================================
     SEND LOCATION TO ACTIVE DELIVERIES
  ===================================================== */

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    if (!currentLocation) {
      return;
    }

    if (!activeOrders?.length) {
      return;
    }

    const pickedUpOrders = activeOrders.filter(
      (order) => order.status === "picked_up",
    );

    if (!pickedUpOrders.length) {
      return;
    }

    const { latitude, longitude } = currentLocation;

    if (latitude == null || longitude == null) {
      return;
    }

    console.log("📍 Sending delivery location:", {
      latitude,
      longitude,
      orders: pickedUpOrders.length,
    });

    pickedUpOrders.forEach((order) => {
      if (!order?.orderId) {
        return;
      }
      sendLocationUpdate(order.orderId, latitude, longitude);
    });
  }, [isOnline, currentLocation, activeOrders]);

  return null;
}
