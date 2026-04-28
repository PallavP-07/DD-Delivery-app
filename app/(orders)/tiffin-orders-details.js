import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
} from "react-native";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import GradientScreen from "../../src/components/layout/ScreenLayout";

const COLORS = {
  primary: "#22c55e",
  secondary: "#16a34a",
  bg: "#f5f7f9",
  text: "#1f2937",
  gray: "#6b7280",
  border: "#e5e7eb",
};

const USER = {
  name: "Rahul Sharma",
  phone: "9999999999",
  vendorPhone: "8888888888",
  userAddress: "Sector 62, Noida",
  vendorAddress: "Tiffin Center, Sector 50, Noida",
  distance: "3.2 km",
  eta: "12 mins",
};

const getWeekData = () =>
  Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    date: `Apr ${20 + i}`,
    status: i === 0 ? "pending" : "delivered",
  }));

export default function TiffinOrderScreen() {
  const { id } = useLocalSearchParams();
  const [days, setDays] = useState(getWeekData());

  const todayIndex = 0;
  const today = days[todayIndex];

  const updateStatus = () => {
    setDays((prev) =>
      prev.map((item, i) => {
        if (i !== todayIndex) return item;

        if (item.status === "pending") return { ...item, status: "picked" };
        if (item.status === "picked") return { ...item, status: "delivered" };

        return item;
      }),
    );
  };

  const openMap = (destination) => {
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
    );
  };

  const call = (phone) => Linking.openURL(`tel:${phone}`);

  const getColor = (status) => {
    if (status === "delivered") return "#16a34a";
    if (status === "picked") return "#f59e0b";
    return "#ef4444";
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        {/* 🔥 HERO CARD */}
        <View style={styles.heroCard}>
          {/* Header */}
          <View style={styles.rowBetween}>
            <Text style={styles.name}>{USER.name}</Text>
            <Text style={[styles.badge, { color: getColor(today.status) }]}>
              {today.status.toUpperCase()}
            </Text>
          </View>

          {/* Vendor */}
          <View style={styles.locationBox}>
            <Ionicons name="restaurant" size={18} color={COLORS.primary} />
            <Text style={styles.locationText}>{USER.vendorAddress}</Text>
          </View>

          {/* User */}
          <View style={styles.locationBox}>
            <Ionicons name="home" size={18} color="#3b82f6" />
            <Text style={styles.locationText}>{USER.userAddress}</Text>
          </View>

          {/* Distance */}
          <Text style={styles.meta}>
            📍 {USER.distance} • ⏱ {USER.eta}
          </Text>

          {/* Step Tracker */}
          <View style={styles.stepRow}>
            <Step label="Pickup" active={today.status !== "pending"} />
            <Line />
            <Step label="On Way" active={today.status === "picked"} />
            <Line />
            <Step label="Delivered" active={today.status === "delivered"} />
          </View>

          {/* Helper */}
          <Text style={[styles.helper, { color: getColor(today.status) }]}>
            {today.status === "pending"
              ? "Go to vendor and pickup order"
              : today.status === "picked"
                ? "Deliver to customer"
                : "Delivery completed"}
          </Text>

          {/* ACTION BUTTON */}
          {today.status !== "delivered" && (
            <TouchableOpacity style={styles.mainBtn} onPress={updateStatus}>
              <Text style={styles.mainText}>
                {today.status === "pending"
                  ? "Pickup from Vendor"
                  : "Deliver to Customer"}
              </Text>
            </TouchableOpacity>
          )}

          {/* CALL + MAP */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => call(USER.phone)}
            >
              <Ionicons name="call-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>User</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => call(USER.vendorPhone)}
            >
              <Ionicons name="call-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>Vendor</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.mapBtn}
              onPress={() => openMap(USER.vendorAddress)}
            >
              <Ionicons name="navigate-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>Route</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔥 HISTORY */}
        <Text style={styles.sectionTitle}>Last 7 Days</Text>

        <FlatList
          data={days}
          keyExtractor={(item) => item.day.toString()}
          renderItem={({ item, index }) => (
            <View style={styles.dayCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.dayTitle}>Day {item.day}</Text>
                {index === todayIndex && (
                  <Text style={styles.todayTag}>TODAY</Text>
                )}
              </View>

              <Text style={styles.date}>{item.date}</Text>

              <Text style={{ color: getColor(item.status), fontWeight: "600" }}>
                {item.status}
              </Text>
            </View>
          )}
        />
      </View>
    </GradientScreen>
  );
}

/* ---------- SMALL COMPONENTS ---------- */

const Step = ({ label, active }) => (
  <View style={{ alignItems: "center" }}>
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 20,
        backgroundColor: active ? "#22c55e" : "#e5e7eb",
      }}
    />
    <Text style={{ fontSize: 11, marginTop: 4 }}>{label}</Text>
  </View>
);

const Line = () => (
  <View
    style={{
      flex: 1,
      height: 2,
      backgroundColor: "#e5e7eb",
      marginHorizontal: 6,
    }}
  />
);

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },

  heroCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    elevation: 5,
    marginBottom: 16,
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
  },

  badge: {
    fontSize: 12,
    fontWeight: "700",
  },

  locationBox: {
    flexDirection: "row",
    marginTop: 8,
    alignItems: "center",
  },

  locationText: {
    marginLeft: 8,
    color: COLORS.gray,
    fontSize: 13,
  },

  meta: {
    marginTop: 10,
    fontWeight: "600",
    color: COLORS.primary,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },

  helper: {
    marginTop: 10,
    fontWeight: "600",
  },

  mainBtn: {
    backgroundColor: COLORS.primary,
    marginTop: 14,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  mainText: {
    color: "#fff",
    fontWeight: "700",
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },

  smallBtn: {
    flexDirection: "row",
    backgroundColor: "#3b82f6",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },

  mapBtn: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    marginLeft: 4,
    fontSize: 12,
  },

  sectionTitle: {
    fontWeight: "700",
    marginBottom: 8,
    color: COLORS.text,
  },

  dayCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },

  dayTitle: {
    fontWeight: "600",
  },

  todayTag: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 12,
  },

  date: {
    color: COLORS.gray,
    marginTop: 4,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
