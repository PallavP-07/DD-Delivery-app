import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import React, { useState, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import GradientScreen from "../../src/components/layout/ScreenLayout";

const COLORS = {
  primary: "#2ecc71",
  light: "#eafaf1",
  text: "#2c3e50",
  gray: "#7f8c8d",
};

const INITIAL_ORDERS = [
  {
    id: 1,
    name: "Rahul Sharma",
    address: "Sector 62, Noida",
    time: "12:30 PM",
    status: "pending",
  },
  {
    id: 2,
    name: "Anjali Verma",
    address: "Karol Bagh, Delhi",
    time: "1:00 PM",
    status: "picked",
  },
  {
    id: 3,
    name: "Vikas Singh",
    address: "Dwarka, Delhi",
    time: "12:45 PM",
    status: "delivered",
  },
  {
    id: 4,
    name: "Neha Gupta",
    address: "Lajpat Nagar, Delhi",
    time: "1:15 PM",
    status: "pending",
  },
  {
    id: 5,
    name: "Amit Jain",
    address: "Rohini, Delhi",
    time: "12:15 PM",
    status: "picked",
  },
];

export default function Orders() {
  const router = useRouter();
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  // 🔥 Remove delivered users
  const activeOrders = useMemo(() => {
    return orders.filter((o) => o.status !== "delivered");
  }, [orders]);

  // 🔥 Sort (pending → picked)
  const sortedOrders = useMemo(() => {
    const priority = { pending: 0, picked: 1 };
    return [...activeOrders].sort(
      (a, b) => priority[a.status] - priority[b.status],
    );
  }, [activeOrders]);

  // 🔥 Status update
  const updateStatus = (id) => {
    setOrders((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        if (item.status === "pending") return { ...item, status: "picked" };
        if (item.status === "picked") return { ...item, status: "delivered" };

        return item;
      }),
    );
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "picked":
        return { bg: "#fef5e7", color: "#f39c12", label: "Picked Up" };
      default:
        return { bg: "#fdecea", color: "#e74c3c", label: "Pending Pickup" };
    }
  };

  const renderItem = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);

    return (
      <TouchableOpacity
        onPress={() => router.push(`/(orders)/tiffin-orders-details`)}
        style={styles.card}
      >
        {/* Top */}
        <View style={styles.rowBetween}>
          <Text style={styles.name}>{item.name}</Text>

          <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
            <Text style={{ color: statusStyle.color, fontSize: 12 }}>
              {statusStyle.label}
            </Text>
          </View>
        </View>

        {/* Address */}
        <View style={styles.row}>
          <Ionicons name="location-outline" size={16} color={COLORS.gray} />
          <Text style={styles.subText}>{item.address}</Text>
        </View>

        {/* Time */}
        <View style={styles.row}>
          <Ionicons name="time-outline" size={16} color={COLORS.gray} />
          <Text style={styles.subText}>{item.time}</Text>
        </View>

        {/* Actions */}
        <View style={styles.rowBetween}>
          <Text style={{ color: COLORS.primary, fontSize: 13 }}>
            View Details
          </Text>

          <TouchableOpacity
            onPress={() => updateStatus(item.id)}
            style={styles.actionBtn}
          >
            <Text style={styles.actionText}>
              {item.status === "pending" ? "Pickup" : "Deliver"}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <GradientScreen>
      <View style={{ padding: 16 }}>
        <Text style={styles.heading}>Today's Deliveries</Text>

        {/* 👥 Count */}
        <Text style={styles.subHeading}>{activeOrders.length}/10 Assigned</Text>

        <FlatList
          data={sortedOrders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subHeading: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 3,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },

  subText: {
    marginLeft: 6,
    color: COLORS.gray,
    fontSize: 13,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  actionBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  actionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});
