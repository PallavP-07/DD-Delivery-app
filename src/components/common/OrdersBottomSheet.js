import React, {
  useRef,
  useEffect,
  useMemo,
  useCallback,
  useState,
} from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";

import { Colors } from "../../theme";

export default function OrdersBottomSheet() {
  const bottomSheetRef = useRef(null);
  const screenHeight = Dimensions.get("window").height;

  const orders = [
    {
      orderId: "ORD001",
      customerName: "Rahul Sharma",
      status: "pending",
      items: ["Pizza", "Coke"],
      total: 250,
      time: "10:30 AM",
    },
    {
      orderId: "ORD002",
      customerName: "Anjali Verma",
      status: "accepted",
      items: ["Burger", "Fries"],
      total: 180,
      time: "10:45 AM",
    },
    {
      orderId: "ORD003",
      customerName: "Amit Singh",
      status: "pending",
      items: ["Biryani"],
      total: 320,
      time: "11:00 AM",
    },
    {
      orderId: "ORD004",
      customerName: "Priya Patel",
      status: "delivered",
      items: ["Sandwich"],
      total: 120,
      time: "09:50 AM",
    },
    {
      orderId: "ORD005",
      customerName: "Amit Singh",
      status: "pending",
      items: ["Biryani"],
      total: 320,
      time: "11:00 AM",
    },
    {
      orderId: "ORD006",
      customerName: "Priya Patel",
      status: "delivered",
      items: ["Sandwich"],
      total: 120,
      time: "09:50 AM",
    },
    {
      orderId: "ORD007",
      customerName: "Amit Singh",
      status: "pending",
      items: ["Biryani"],
      total: 320,
      time: "11:00 AM",
    },
    {
      orderId: "ORD008",
      customerName: "Priya Patel",
      status: "delivered",
      items: ["Sandwich"],
      total: 120,
      time: "09:50 AM",
    },
  ];

  const snapPoints = useMemo(() => ["4%", "45%", "75%"], []);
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

  // 🔥 simple card UI
  const renderOrderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.orderId}>{item.orderId}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>

      <Text style={styles.customer}>{item.customerName}</Text>

      <Text style={styles.items}>{item.items.join(", ")}</Text>

      <View style={styles.rowBetween}>
        <Text style={styles.price}>₹{item.total}</Text>
        <Text style={[styles.status, styles.pending]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
    </View>
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      enableOverDrag={false}
      snapPoints={snapPoints}
      enablePanDownToClose={false}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.bg}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>{orders.length} New Orders</Text>
      </View>
      {/* LIST */}
      <BottomSheetFlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={styles.list}
        renderItem={renderOrderItem}
        ListEmptyComponent={<Text style={styles.empty}>No pending orders</Text>}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bg: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#fff",
    borderColor: Colors.green300,
    borderWidth: 1.5,
  },

  handle: {
    backgroundColor: Colors.darkGreen,
    width: 50,
    marginTop: 5,
  },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
  },

  // 🔥 CARD UI
  card: {
    backgroundColor: "#f9f9f9",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  orderId: {
    fontWeight: "600",
    fontSize: 14,
  },

  time: {
    fontSize: 12,
    color: "#666",
  },

  customer: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: "500",
  },

  items: {
    marginTop: 4,
    fontSize: 13,
    color: "#555",
  },

  price: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: "bold",
  },

  status: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
  },

  pending: {
    color: "#ff9800",
  },
});
