import { View, Text } from "react-native";
import React, { useRef, useState } from "react";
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
  const parsedOrder = JSON.parse(order);
  console.log(parsedOrder);
  const { currentLocation } = useLocationStore();
  const [sheetIndex, setSheetIndex] = useState(0);
  const bottomSheetRef = useRef(null);

  const snapPoints = useMemo(() => ["20%", "50%", "70%"], []);
  const driverLat = Number(parsedOrder?.delivery_agent?.location?.lat);
  const driverLng = Number(parsedOrder?.delivery_agent?.location?.lng);

  const vendorLat = Number(parsedOrder?.vendor_location?.lat);
  const vendorLng = Number(parsedOrder?.vendor_location?.lng);

  const userLat = Number(parsedOrder?.drop_location?.lat);
  const userLng = Number(parsedOrder?.drop_location?.lng);

  // 🚀 Decide destination based on status
  const destinationCoords =
    parsedOrder?.overall_status === "picked"
      ? { latitude: userLat, longitude: userLng } // 🏠 go to user
      : { latitude: vendorLat, longitude: vendorLng }; // 🍴 go to vendor
  return (
    <GradientScreen>
      <CommonHeader title={`Order : ${parsedOrder.order_id}`} />
      <View style={{ flex: 1, paddingHorizontal: 10 }}>
        {/* MAP CONTAINER */}
        <View style={styles.mapContainer}>
          <LiveTrackingMap
            driverLocation={{
              latitude: driverLat,
              longitude: driverLng,
            }}
            destination={destinationCoords}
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
                <OrderCard
                  order={{
                    id: parsedOrder.order_id,
                    status: parsedOrder.overall_status,
                    restaurant: parsedOrder.restaurant,
                    location: parsedOrder.drop_location?.landmark,
                    address: `${parsedOrder.drop_location?.building}, ${parsedOrder.drop_location?.landmark}`,
                    earning: parsedOrder.payment?.total,
                    time: `${parsedOrder.preparation_time} mins`,
                    distance: "2.5 km", // optional (you can calculate later)
                  }}
                />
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
    borderRadius: 20,
    overflow: "hidden", // 🔥 required for rounded map
    marginTop: 10,
    marginBottom: 16,
    // optional shadow
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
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
