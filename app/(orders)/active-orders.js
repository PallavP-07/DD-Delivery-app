import { View, Text } from "react-native";
import React, { useRef, useState } from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useLocationStore } from "../../src/store/locationStore";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import LiveTrackingMap from "../../src/components/Orders/liveTrackTest";
import { StyleSheet } from "react-native";

import { Colors } from "../../src/theme";
const ActiveOrdersScreen = () => {
  const { currentLocation } = useLocationStore();
  const [sheetIndex, setSheetIndex] = useState(0);
  const bottomSheetRef = useRef(null);

  const snapPoints = useMemo(() => ["20%", "50%", "80%"], []);

  return (
    <GradientScreen>
      <CommonHeader title="Active Orders" />
      <View style={{ flex: 1, paddingHorizontal: 12 }}>
        {/* MAP CONTAINER */}
        <View style={styles.mapContainer}>
          <LiveTrackingMap
            driverLocation={{
              latitude: 19.2437,
              longitude: 73.1355,
            }}
            destination={{
              latitude: 19.2468,
              longitude: 73.1392,
            }}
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
                <Text>Awesome 🔥</Text>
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
    marginBottom: 20,
    // optional shadow
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  sheetWrapper: {
    flex: 1,
    paddingHorizontal: 0, // already given outside
    paddingTop: 10,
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
