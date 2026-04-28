import { View, Text } from "react-native";
import React from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";

const earning = () => {
  return (
    <GradientScreen>
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Earnings Screen</Text>
      </View>
    </GradientScreen>
  );
};

export default earning;
