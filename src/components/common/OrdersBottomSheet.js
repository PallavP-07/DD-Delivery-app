import React, { useRef, useEffect, useMemo, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";

import { Colors } from "../../theme";
import { useDeliveryStore } from "../../store/orderStore";
import OrderCard from "../Orders/OrderCard"; // ✅ use your real card

export default function OrdersBottomSheet() {
  const bottomSheetRef = useRef(null);

  /* ================= STORE ================= */

  const sheetOpen = useDeliveryStore((s) => s.sheetOpen);
  const closeSheet = useDeliveryStore((s) => s.closeSheet);

  /* ================= FILTER ================= */

  const pendingOrders = useDeliveryStore((s) => s.pendingOrders);
  const isIncomingOrder = useDeliveryStore((s) => s.isIncomingOrder);
  /* ================= SHEET CONTROL ================= */

  const snapPoints = useMemo(() => ["5%", "25%", "80%"], []);

  /* ================= BACKDROP ================= */
  useEffect(() => {
    if (isIncomingOrder && bottomSheetRef.current) {
      bottomSheetRef.current.snapToIndex(1); // 👈 bump to middle
    }
  }, [isIncomingOrder]);
  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={1}
        disappearsOnIndex={0}
        opacity={0.4}
      />
    ),
    [],
  );

  /* ================= RENDER ================= */

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose={false}
      onClose={closeSheet}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.bg}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>{pendingOrders.length} New Orders</Text>
      </View>

      {/* LIST */}
      <BottomSheetFlatList
        data={pendingOrders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <OrderCard order={item} /> // ✅ REAL CARD
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No New Delivery Request</Text>
        }
      />
    </BottomSheet>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  bg: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#fff",
    borderColor: Colors.green500,
    borderWidth: 1.8,
  },

  handle: {
    backgroundColor: Colors.darkGreen,
    width: 50,
    marginTop: 5,
  },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
  },

  list: {
    paddingBottom: 40,
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
  },
});
