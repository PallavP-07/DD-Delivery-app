import { useEffect, useRef } from "react";
// import { useOrderStore } from "@/store/orderStore";
import { playOrderSound, stopOrderSound } from "../service/orderSound";

export function usePendingOrderSound() {
  // const pendingCount = useOrderStore(
  //   (s) => s.orders.filter((o) => o.status === "pending").length
  // );
  const pendingCount = 0;
  const isPlaying = useRef(false);

  useEffect(() => {
    // Start sound when first pending arrives
    if (pendingCount > 0 && !isPlaying.current) {
      playOrderSound();
      isPlaying.current = true;
    }

    // Stop sound when no pending
    if (pendingCount === 0 && isPlaying.current) {
      stopOrderSound();
      isPlaying.current = false;
    }
  }, [pendingCount]);
}
