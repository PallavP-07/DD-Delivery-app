// src/components/TrackingManager.tsx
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

  useDeliverySocket(isOnline && !!profile?.id);

  useEffect(() => {
    if (!isOnline) return;
    if (!currentLocation) return;
    if (!activeOrders?.length) return;

    const timer = setInterval(() => {
      activeOrders.forEach((order) => {
        if (order.status === "picked_up") {
          sendLocationUpdate(
            order.orderId,
            currentLocation.latitude,
            currentLocation.longitude,
          );
        }
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [isOnline, currentLocation, activeOrders]);

  return null;
}
