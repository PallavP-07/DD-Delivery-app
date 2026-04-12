import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";
import { UnderLinedTabBar } from "../../src/components/ui/UnderLinedTabBar";
/* 🔹 Tabs */
const TABS = [
  { key: "breakfast", title: "Breakfast" },
  { key: "lunch", title: "Lunch" },
  { key: "snacks", title: "Snacks" },
  { key: "dinner", title: "Dinner" },
];

/* 🔹 Dummy Data (add type for filtering) */
const DATA = [
  {
    id: "1",
    type: "breakfast",
    name: "Hamza Ali",
    address: "201/D, Annata Apts, Andheri 400069",
    time: "Yesterday, 09:00PM",
    items: "Aloo tiki (1), Chicken Masala (1)",
    amount: "400",
    orderId: "998070",
  },
  {
    id: "2",
    type: "lunch",
    name: "Ali Khan",
    address: "Green Valley, Mumbai 400070",
    time: "Today, 08:30PM",
    items: "Paneer Tikka (2), Butter Chicken (1)",
    amount: "400",
    orderId: "998071",
  },
  {
    id: "3",
    type: "snacks",
    name: "Ali Khan",
    address: "Green Valley, Mumbai 400070",
    time: "Yesterday, 08:30PM",
    items: "Aloo Tikki (1), Chicken Curry (1)",
    amount: "450",
    orderId: "998072",
  },
  {
    id: "4",
    type: "dinner",
    name: "Ayesha Khan",
    address: "Blue Sky Residency, Mumbai 400070",
    time: "Today, 08:15PM",
    items: "Paneer Tikka (2), Chicken Biryani (1)",
    amount: "550",
    orderId: "998073",
  },
];

const DeliveryHistoryScreen = () => {
  const [activeTab, setActiveTab] = useState("breakfast");

  /* 🔹 Filter data */
  const filteredData = useMemo(() => {
    return DATA.filter((item) => item.type === activeTab);
  }, [activeTab]);

  const renderItem = ({ item }) => (
    <OrderCard item={item} onPress={() => console.log(item.id)} />
  );

  return (
    <GradientScreen>
      <CommonHeader title={"Delivery History"} />

      {/* 🔥 TAB BAR */}
      <UnderLinedTabBar
        tabs={TABS}
        activeKey={activeTab}
        onTabChange={setActiveTab}
      />

      {/* 🔥 LIST */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No orders found</Text>}
      />
    </GradientScreen>
  );
};

export default DeliveryHistoryScreen;
const OrderCard = ({ item, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {/* TOP */}
      <View style={styles.rowBetween}>
        <View style={styles.row}>
          <Ionicons
            name="location-outline"
            size={18}
            color={Colors.darkGreen}
          />
          <Text style={styles.addressTitle}> Delivery At</Text>
        </View>

        <Text style={styles.time}>{item.time}</Text>
      </View>

      <Text style={styles.address}>{item.address}</Text>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* BOTTOM */}
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.items}>{item.items}</Text>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.orderId}>Order ID - {item.orderId}</Text>
          <Text style={styles.amount}>Rs. {item.amount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  addressTitle: {
    fontSize: Typography.small,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  time: {
    fontSize: Typography.small,
    color: Colors.darkGreen,
  },

  address: {
    marginTop: 4,
    fontSize: Typography.small,
    color: "#6B7280",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 10,
  },

  name: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  items: {
    fontSize: Typography.small,
    color: "#6B7280",
    marginTop: 2,
  },

  orderId: {
    fontSize: Typography.small,
    color: "#6B7280",
  },

  amount: {
    fontSize: Typography.body,
    fontFamily: fontStyle.bold,
    color: Colors.primary,
    marginTop: 2,
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#6B7280",
  },
});
