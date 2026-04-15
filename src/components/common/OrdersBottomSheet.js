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

  const orders = useDeliveryStore((s) => s.orders);
  const sheetOpen = useDeliveryStore((s) => s.sheetOpen);
  const closeSheet = useDeliveryStore((s) => s.closeSheet);

  /* ================= FILTER ================= */

  const pendingOrders = useMemo(
    () => (orders || []).filter((o) => o.status === "pending"),
    [orders],
  );
  console.log(pendingOrders);
  /* ================= SHEET CONTROL ================= */

  const snapPoints = useMemo(() => ["5%", "45%", "80%"], []);

  /* ================= BACKDROP ================= */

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
    borderColor: Colors.green300,
    borderWidth: 1.5,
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
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
  },
});
