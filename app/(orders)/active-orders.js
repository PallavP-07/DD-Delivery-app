import { View, Text, ScrollView } from "react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useLocationStore } from "../../src/store/locationStore";
import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import LiveTrackingMap from "../../src/components/Orders/liveTrackTest";
import { StyleSheet } from "react-native";

import { Colors } from "../../src/theme";
import { useLocalSearchParams } from "expo-router";
import OrderCard from "../../src/components/Orders/OrderCard";
import { useDeliveryStore } from "../../src/store/orderStore";
import { getDeliverySocket } from "../../src/service/socket";
const ActiveOrdersScreen = () => {
  const { orderId, fakeOrderId } = useLocalSearchParams();
  const activeOrders = useDeliveryStore((s) => s.activeOrders);
  const order = useMemo(() => {
    return activeOrders.find(
      (o) => String(o.fakeOrderId) === String(fakeOrderId),
    );
  }, [activeOrders, fakeOrderId]);

  const currentLocation = useLocationStore((s) => s.currentLocation);
  console.log(currentLocation);
  const [sheetIndex, setSheetIndex] = useState(0);
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ["15%", "45%", "75%"], []);
  const driverLocation = {
    latitude: Number(currentLocation?.latitude),
    longitude: Number(currentLocation?.longitude),
  };

  const vendorLocation = {
    latitude: Number(order?.restaurant?.location?.lat),
    longitude: Number(order?.restaurant?.location?.lng),
  };

  const customerLocation = {
    latitude: Number(order?.customer?.location?.lat),
    longitude: Number(order?.customer?.location?.lng),
  };

  const destination =
    order?.status === "on_way"
      ? vendorLocation // go to restaurant
      : customerLocation; // go to customer

  useEffect(() => {
    if (!order) return;

    if (order.status !== "picked_up") {
      return;
    }

    const socket = getDeliverySocket();

    const interval = setInterval(() => {
      if (!currentLocation) return;

      socket?.emit("LOCATION_UPDATE", {
        orderId: order.orderId,

        latitude: currentLocation.latitude,

        longitude: currentLocation.longitude,
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [currentLocation, order?.status]);

  if (!order) {
    return (
      <GradientScreen>
        <CommonHeader title="Order" />
        <Text style={{ textAlign: "center", marginTop: 50 }}>
          Loading order...
        </Text>
      </GradientScreen>
    );
  }
  return (
    <GradientScreen>
      <CommonHeader title={`Current Order : ${order.orderId}`} />
      <View style={{ flex: 1, paddingHorizontal: 10 }}>
        {/* MAP CONTAINER */}
        <View style={styles.mapContainer}>
          <LiveTrackingMap
            driverLocation={driverLocation}
            destination={destination}
            bottomSheetIndex={sheetIndex}
          />

          <BottomSheet
            ref={bottomSheetRef}
            index={0}
            onChange={(index) => setSheetIndex(index)}
            snapPoints={snapPoints}
            enablePanDownToClose={false}
            handleIndicatorStyle={styles.handle}
            backgroundStyle={styles.bg}
          >
            <BottomSheetScrollView
              contentContainerStyle={{ paddingBottom: 40 }}
              showsVerticalScrollIndicator={false}
            >
              <OrderCard order={order} />
            </BottomSheetScrollView>
          </BottomSheet>
        </View>
      </View>
    </GradientScreen>
  );
};

export default ActiveOrdersScreen;

const styles = StyleSheet.create({
  mapContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 10,
    marginBottom: 16,
    // optional shadow
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
  },

  sheetWrapper: {
    flex: 1,
  },

  bg: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#fff",
  },
  handle: {
    backgroundColor: Colors.darkGreen,
    width: 50,
    marginTop: 5,
  },
});
