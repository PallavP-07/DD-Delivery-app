import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import React, { useState, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { useRouter } from "expo-router";

const COLORS = {
  primary: "#16A34A",
  light: "#DCFCE7",
  text: "#111827",
  gray: "#6B7280",
};

const INITIAL_ORDERS = [
  {
    id: "ORD1234",
    customerName: "Rahul Sharma",
    time: "12:30 PM",
    meal: "Lunch",
    totalDays: 30,
    completedDays: 12,
    status: "pending",
  },
  {
    id: "ORD5678",
    customerName: "Anjali Verma",
    time: "1:00 PM",
    meal: "Lunch",
    totalDays: 30,
    completedDays: 18,
    status: "picked",
  },
  {
    id: "ORD9999",
    customerName: "Vikas Singh",
    time: "12:45 PM",
    meal: "Dinner",
    totalDays: 7,
    completedDays: 7,
    status: "delivered",
  },
];

export default function Orders() {
  const router = useRouter();
  const [orders] = useState(INITIAL_ORDERS);

  /* 🔥 remove delivered */
  const activeOrders = useMemo(() => {
    return orders.filter((o) => o.status !== "delivered");
  }, [orders]);

  /* 🔥 sort */
  const sortedOrders = useMemo(() => {
    const priority = { pending: 0, picked: 1 };
    return [...activeOrders].sort(
      (a, b) => priority[a.status] - priority[b.status]
    );
  }, [activeOrders]);

  const getStatusUI = (status) => {
    switch (status) {
      case "picked":
        return { label: "Picked", bg: "#FEF3C7", color: "#F59E0B" };
      default:
        return { label: "Pending", bg: "#FEE2E2", color: "#EF4444" };
    }
  };

  const renderItem = ({ item }) => {
    const status = getStatusUI(item.status);
    const progress = item.completedDays / item.totalDays;

    return (
      <View style={styles.card}>
        {/* TOP */}
        <View style={styles.rowBetween}>
          <Text style={styles.name}>{item.customerName}</Text>
          <Text style={styles.orderId}>#{item.id}</Text>
        </View>

        {/* DELIVERY TIME */}
        <View style={styles.row}>
          <Ionicons name="time-outline" size={16} color={COLORS.gray} />
          <Text style={styles.timeText}>
            Deliver before {item.time}
          </Text>

          <View style={styles.mealBadge}>
            <Text style={styles.mealText}>{item.meal}</Text>
          </View>
        </View>

        {/* PROGRESS */}
        <View style={{ marginTop: 10 }}>
          <Text style={styles.progressText}>
            {item.completedDays}/{item.totalDays} days completed
          </Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%` },
              ]}
            />
          </View>
        </View>

        {/* BOTTOM */}
        <View style={styles.rowBetween}>
          {/* STATUS */}
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Text style={{ color: status.color, fontSize: 12 }}>
              {status.label}
            </Text>
          </View>

          {/* VIEW DETAILS BUTTON */}
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(orders)/tiffin-orders-details",
                params: { id: item.id },
              })
            }
            style={styles.detailBtn}
          >
            <Text style={styles.detailText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <GradientScreen>
      <View style={{ padding: 16 }}>
        <Text style={styles.heading}>Today’s Tasks</Text>
        <Text style={styles.subHeading}>
          {activeOrders.length} Active Deliveries
        </Text>

        <FlatList
          data={sortedOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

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
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    elevation: 4,
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  orderId: {
    fontSize: 12,
    color: COLORS.gray,
  },

  timeText: {
    marginLeft: 6,
    color: COLORS.text,
    fontSize: 13,
    flex: 1,
  },

  mealBadge: {
    backgroundColor: COLORS.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  mealText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "600",
  },

  progressText: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },

  progressBar: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
  },

  progressFill: {
    height: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  detailBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  detailText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
});