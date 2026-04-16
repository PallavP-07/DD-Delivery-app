import { View, Text } from "react-native";
import React, { useMemo, useRef, useState } from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useLocationStore } from "../../src/store/locationStore";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import LiveTrackingMap from "../../src/components/Orders/liveTrackTest";
import { StyleSheet } from "react-native";

import { Colors } from "../../src/theme";
import { useLocalSearchParams } from "expo-router";
import OrderCard from "../../src/components/Orders/OrderCard";
const ActiveOrdersScreen = () => {
  const { order } = useLocalSearchParams();
  const parsedOrder = order ? JSON.parse(order) : null;
  console.log(parsedOrder);
  if (!parsedOrder) return null;
  console.log(parsedOrder.vendor);
  const currentLocation = useLocationStore((s) => s.currentLocation);
  const [sheetIndex, setSheetIndex] = useState(0);
  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ["20%", "50%", "70%"], []);
  const driverLocation = {
    latitude: Number(parsedOrder?.delivery?.location?.lat),
    longitude: Number(parsedOrder?.delivery?.location?.lng),
  };

  const vendorLocation = {
    latitude: Number(parsedOrder?.vendor?.location?.latitude),
    longitude: Number(parsedOrder?.vendor?.location?.longitude),
  };

  const customerLocation = {
    latitude: Number(parsedOrder?.customer?.location?.latitude),
    longitude: Number(parsedOrder?.customer?.location?.longitude),
  };

  const destination =
    parsedOrder?.delivery?.status === "on_way"
      ? vendorLocation // 🏠
      : customerLocation; // 🍴
  return (
    <GradientScreen>
      <CommonHeader title={`Current Order : ${parsedOrder.orderId}`} />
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
            index={1}
            onChange={(index) => setSheetIndex(index)}
            snapPoints={snapPoints}
            enablePanDownToClose={false}
            handleIndicatorStyle={styles.handle}
            backgroundStyle={styles.bg}
          >
            <BottomSheetView style={styles.sheetWrapper}>
              <View>
                <OrderCard order={parsedOrder} />
              </View>
            </BottomSheetView>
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
    overflow: "hidden", // 🔥 required for rounded map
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
    paddingHorizontal: 0,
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
