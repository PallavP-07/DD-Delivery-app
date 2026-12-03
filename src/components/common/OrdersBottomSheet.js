import React, { useRef, useEffect, useMemo, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";

import { Colors, fontStyle } from "../../theme";
import { useDeliveryStore } from "../../store/orderStore";
import OrderCard from "../Orders/OrderCard"; // ✅ use your real card
import { Ionicons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import { fs } from "../../utils/scale";

export default function OrdersBottomSheet() {
  const bottomSheetRef = useRef(null);

  /* ================= STORE ================= */

  const sheetOpen = useDeliveryStore((s) => s.sheetOpen);
  const closeSheet = useDeliveryStore((s) => s.closeSheet);

  /* ================= FILTER ================= */

  const pendingOrders = useDeliveryStore((s) => s.pendingOrders);
  const isIncomingOrder = useDeliveryStore((s) => s.isIncomingOrder);
  /* ================= SHEET CONTROL ================= */

  const snapPoints = useMemo(() => ["8%", "25%", "80%"], []);

  /* ================= BACKDROP ================= */
  useEffect(() => {
    if (!bottomSheetRef.current) return;

    if (isIncomingOrder) {
      bottomSheetRef.current.snapToIndex(1);
    } else if (pendingOrders.length === 0) {
      bottomSheetRef.current.snapToIndex(0);
    }
  }, [isIncomingOrder, pendingOrders.length]);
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
        extraData={pendingOrders}
        keyExtractor={(item) => String(item.orderId)}
        contentContainerStyle={[
          styles.list,
          pendingOrders.length === 0 && styles.emptyListContainer,
        ]}
        renderItem={({ item }) => <OrderCard order={item} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyAnimationContainer}>
              <LottieView
                source={require("../../../assets/lotti-files/online-boy.json")}
                autoPlay
                loop
                resizeMode="contain"
                style={styles.emptyAnimation}
              />
            </View>

            <Text style={styles.emptyTitle}>All caught up!</Text>

            <Text style={styles.emptyDescription}>
              No delivery requests just yet. Stay online and we'll let you know
              as soon as a new order comes your way.
            </Text>

            <View style={styles.waitingHint}>
              <Ionicons
                name="notifications-outline"
                size={17}
                color={Colors.primary}
              />
              <Text style={styles.waitingHintText}>
                New requests will appear here
              </Text>
            </View>
          </View>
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
    backgroundColor: Colors.textLight,
    borderColor: Colors.green500,
    borderWidth: 1.8,
  },

  handle: {
    backgroundColor: Colors.darkGreen,
    width: 40,
    marginTop: 5,
    height: 4,
  },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  title: {
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  list: {
    paddingBottom: 40,
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
  },

  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
  },

  emptyAnimationContainer: {
    width: 200,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  emptyAnimation: {
    width: 200,
    height: 200,
  },

  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF8EF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
    marginBottom: 14,
    gap: 7,
  },

  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#22A45A",
  },

  onlineBadgeText: {
    fontSize: fs(10),
    fontFamily: fontStyle.semiBold,
    letterSpacing: 1,
    color: "#188447",
  },

  emptyTitle: {
    fontSize: fs(21),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    textAlign: "center",
    marginBottom: 8,
  },

  emptyDescription: {
    fontSize: fs(13),
    lineHeight: 20,
    color: "#777",
    textAlign: "center",
    maxWidth: 300,
  },

  waitingHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F4F8F5",
  },

  waitingHintText: {
    fontSize: fs(12),
    fontWeight: "500",
    color: Colors.primary,
  },
});
