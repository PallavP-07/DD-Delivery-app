import React, { useState, useMemo, useEffect } from "react";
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
import { FilterDropdown } from "../../src/components/ui/FilterDropDown";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import { router } from "expo-router";

/* 🔹 Tabs */
const TABS = [
  { key: "breakfast", title: "Breakfast" },
  { key: "lunch", title: "Lunch" },
  { key: "snacks", title: "Snacks" },
  { key: "dinner", title: "Dinner" },
];

const timelineOptions = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnightly", value: "fortnightly" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "6 Months", value: "6months" },
  { label: "Yearly", value: "yearly" },
];

const DeliveryHistoryScreen = () => {
  const [activeTab, setActiveTab] = useState("breakfast");

  const { orderHistory, fetchOrderHistory, loading } = useHistoryStore();

  useEffect(() => {
    fetchOrderHistory({});
  }, []);

  /* 🔹 Map API → UI */
  const mappedData = useMemo(() => {
    if (!orderHistory) return [];

    return orderHistory.map((item) => {
      const addr = item.delivery_address;

      return {
        id: item.order_id.toString(),

        // ⚠️ until backend gives meal_type
        type: getMealType(item.delivered_at),

        name: item.user?.name,

        address: `${addr?.room}, ${addr?.building_complex_name}, ${addr?.landmark} ${addr?.pincode}`,

        time: formatDate(item.delivered_at),

        items: item.items?.map((i) => `${i.name} (${i.quantity})`).join(", "),

        amount: item.amount,
        orderId: item.order_id,
      };
    });
  }, [orderHistory]);

  /* 🔹 Filter by tab */
  const filteredData = useMemo(() => {
    return mappedData.filter((item) => item.type === activeTab);
  }, [mappedData, activeTab]);

  const renderItem = ({ item }) => (
    <OrderCard item={item} onPress={() => console.log(item.id)} />
  );

  return (
    <GradientScreen>
      <CommonHeader
        title={"Delivery History"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      {/* 🔥 Filter */}
      <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
        <FilterDropdown
          options={timelineOptions}
          onSelect={(item) => {
            fetchOrderHistory({
              timeline: item?.value,
            });
          }}
        />
      </View>

      {/* 🔥 Tabs */}
      <UnderLinedTabBar
        tabs={TABS}
        activeKey={activeTab}
        onTabChange={setActiveTab}
      />

      {/* 🔥 List */}
      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loading ? "Loading..." : "No orders found"}
          </Text>
        }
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

const formatDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  };

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${date.toLocaleDateString("en-IN", options)}, ${time}`;
};

const getMealType = (dateString) => {
  const hour = new Date(dateString).getHours();

  if (hour < 11) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snacks";
  return "dinner";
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
