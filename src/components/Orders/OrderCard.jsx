import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius } from "../../theme";
import * as Linking from "expo-linking";
import { useLocationStore } from "../../store/locationStore";

export default function OrderCard({ order }) {
  const { status } = order;
  const [showInstructions, setShowInstructions] = useState(false);
  const currentLocation = useLocationStore((s) => s.currentLocation);

  const getNearbyLocation = (coords) => {
    return {
      latitude: coords.latitude + 0.01, // ~1km
      longitude: coords.longitude + 0.01,
    };
  };

  const callCustomer = () => {
    Linking.openURL(`tel:${order.phone}`);
  };

  const openMap = () => {
    if (!currentLocation) {
      alert("Location not available yet");
      return;
    }

    // 📍 current rider location
    const origin = `${currentLocation.latitude},${currentLocation.longitude}`;

    // 🏠 dummy nearby drop
    const nearby = getNearbyLocation(currentLocation);

    const destination = `${nearby.latitude},${nearby.longitude}`;

    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;

    Linking.openURL(url);
  };
  const renderBottom = () => {
    switch (status) {
      case "pending":
        return (
          <View style={styles.row}>
            <TouchableOpacity style={styles.acceptBtn}>
              <Text style={styles.acceptText}>Accept (00:30)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.rejectBtn}>
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>
          </View>
        );

      case "accepted":
        return (
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryText}>Confirm Pickup</Text>
          </TouchableOpacity>
        );

      case "picked":
        return (
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryText}>Order Delivered</Text>
          </TouchableOpacity>
        );

      case "delivered":
        return <Text style={styles.link}>Track delivery address</Text>;

      default:
        return null;
    }
  };

  return (
    <View style={styles.card}>
      {/* TOP INFO */}
      <Text style={styles.orderNo}>Order No. {order.id}</Text>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Deliver timeline</Text>
        <Text>{order.time}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Deliver distance</Text>
        <Text>{order.distance}</Text>
      </View>

      {/* RESTAURANT */}
      <View style={styles.section}>
        <Image
          source={{ uri: "https://i.pravatar.cc/300" }}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.title}>{order.restaurant}</Text>
          <Text style={styles.sub}>{order.location}</Text>
        </View>
      </View>

      {/* PAYMENT */}
      <View style={styles.rowBetween}>
        <Text style={styles.paid}>Paid</Text>
        <Text style={styles.amount}>You Get: ₹{order.earning}</Text>
      </View>

      {/* DELIVERY DETAILS */}
      <View style={styles.DeliverySection}>
        <View>
          <Text style={styles.heading}>Delivery Details</Text>
          <Text style={styles.sub}>{order.address}</Text>
        </View>
        <TouchableOpacity
          onPress={callCustomer}
          style={{
            backgroundColor: Colors.lightBackground,
            padding: 5,
            borderRadius: Radius.round,
          }}
        >
          <Ionicons name="call-outline" size={22} color={Colors.darkGreen} />
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={openMap}>
        <Text style={styles.link}>Track delivery address</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.rowBetween}
        onPress={() => setShowInstructions(!showInstructions)}
      >
        <Text style={styles.heading}>Delivery instructions</Text>
        <Ionicons
          name={showInstructions ? "chevron-up" : "chevron-down"}
          size={20}
        />
      </TouchableOpacity>

      {showInstructions && (
        <View style={styles.instructionBox}>
          <Text>Leave at the door</Text>
          <Text style={styles.sub}>Lorem ipsum dolor sit amet...</Text>
        </View>
      )}

      {/* CONDITIONAL EXTRA */}
      {status === "picked" && (
        <TouchableOpacity style={styles.photoBtn}>
          <Ionicons name="camera-outline" size={18} />
          <Text style={styles.photoText}>Click Photo</Text>
        </TouchableOpacity>
      )}

      {/* 🔥 DYNAMIC BOTTOM */}
      <View style={styles.bottom}>{renderBottom()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    margin: 10,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  section: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  DeliverySection: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: Colors.green300,
  },
  orderNo: {
    color: "#7c3aed",
    fontWeight: "600",
  },

  label: {
    color: "#4caf50",
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
  },

  sub: {
    color: "#666",
    fontSize: 13,
  },

  heading: {
    fontWeight: "600",
    marginBottom: 4,
  },

  paid: {
    color: "green",
    fontWeight: "600",
  },

  amount: {
    color: "green",
    fontWeight: "600",
  },

  /* BUTTONS */

  acceptBtn: {
    flex: 1,
    backgroundColor: "#e8f5e9",
    padding: 12,
    borderRadius: 10,
  },

  acceptText: {
    color: "green",
    textAlign: "center",
  },

  rejectBtn: {
    flex: 1,
    backgroundColor: "red",
    padding: 12,
    borderRadius: 10,
  },

  rejectText: {
    color: "#fff",
    textAlign: "center",
  },

  primaryBtn: {
    backgroundColor: "#4caf50",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },

  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#4caf50",
    padding: 10,
    borderRadius: 20,
    marginTop: 10,
  },

  photoText: {
    color: "#4caf50",
  },

  link: {
    color: "#4caf50",
    textAlign: "center",
    marginTop: 10,
  },

  bottom: {
    marginTop: 14,
  },
});
