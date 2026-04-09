import { View, Text } from "react-native";
import React from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import OrderCard from "../../src/components/Orders/OrderCard";

const ActiveOrdersScreen = () => {
  return (
    <GradientScreen>
      <CommonHeader title="Active Orders" />
      <Text>Hii</Text>
      <OrderCard
        order={{
          id: "01",
          status: "delivered",
          time: "15–20 mins",
          distance: "2km",
          restaurant: "Lunch Box",
          location: "Andheri (E), Maharashtra",
          earning: 50,
          address: "201/D, Ananta Apts...",
        }}
      />
    </GradientScreen>
  );
};

export default ActiveOrdersScreen;
