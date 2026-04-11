import { View, Text } from "react-native";
import React from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useLocationStore } from "../../src/store/locationStore";
import LiveTrackingMap from "../../src/components/Orders/locationTracker";
import { BottomSheetFlatList } from "@gorhom/bottom-sheet";
const ActiveOrdersScreen = () => {
  const { currentLocation } = useLocationStore();

  const liveCoords = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }
    : null;

  const restaurantCoords = liveCoords
    ? {
        latitude: liveCoords.latitude + 0.03,
        longitude: liveCoords.longitude + 0.02,
      }
    : null;

  return (
    <GradientScreen>
      <CommonHeader title="Active Orders" />

      {!liveCoords ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          Getting location...
        </Text>
      ) : (
        <LiveTrackingMap
          currentLocation={liveCoords}
          restaurantLocation={restaurantCoords}
          riderImage={require("../../assets/png/rider-top.png")}
          bottomComponent={
            <View style={{ padding: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: "600" }}>
                Order #123
              </Text>
              <Text>Pickup: McDonald's</Text>
              <Text>Drop: Andheri East</Text>
            </View>
          }
        />
      )}
    </GradientScreen>
  );
};

export default ActiveOrdersScreen;
