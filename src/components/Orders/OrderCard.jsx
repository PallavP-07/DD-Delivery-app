import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, Radius } from "../../theme";
import * as Linking from "expo-linking";
import { useLocationStore } from "../../store/locationStore";
import { useEffect, useState } from "react";
import { getDistanceAndTime } from "../../utils/distancFinder";
import { useDeliveryStore } from "../../store/orderStore";

export default function OrderCard({ order }) {
  const { status } = order;
  const [showInstructions, setShowInstructions] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState(null);
  const currentLocation = useLocationStore((s) => s.currentLocation);
  const acceptOrder = useDeliveryStore((s) => s.acceptOrder);
  const rejectOrder = useDeliveryStore((s) => s.rejectOrder);
  const loading = useDeliveryStore((s) => s.loading);
  const callCustomer = () => {
    if (status === "pending") {
      Linking.openURL(`tel:${order.restaurant?.phone}`);
    } else {
      Linking.openURL(`tel:${order.customer?.phone}`);
    }
  };
  const handleAccept = async () => {
    if (!currentLocation) return;

    await acceptOrder({
      orderId: order.orderId,
      branchId: order.raw?.branch_id,
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
    });
  };

  const handleReject = async () => {
    if (!currentLocation) return;

    await rejectOrder({
      orderId: order.orderId,
      branchId: order.raw?.branch_id,
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
    });
  };
  useEffect(() => {
    if (!currentLocation) return;

    const fetchDistance = async () => {
      const origin = {
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
      };

      const target = status === "picked" ? order.customer : order.restaurant;

      const destination = {
        lat: Number(target.latitude),
        lng: Number(target.longitude),
      };

      const result = await getDistanceAndTime(origin, destination);

      if (result) {
        setDistanceInfo(result);
      }
    };

    fetchDistance();
  }, [currentLocation, status]);
  console.log(currentLocation);
  const OrderActions = ({
    status,
    onAccept,
    onReject,
    onPickup,
    onDeliver,
  }) => {
    switch (status) {
      case "pending":
        return (
          <View
            style={{ flex: 1, gap: 20, flexDirection: "row", marginTop: 20 }}
          >
            <TouchableOpacity style={styles.rejectBtn} onPress={onReject}>
              <Text style={{ color: Colors.textLight }}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
              <Text style={{ color: Colors.darkGreen }}>
                {" "}
                <Text>{loading ? "Accepting..." : "Accept"}</Text>
              </Text>
            </TouchableOpacity>
          </View>
        );

      case "on_way":
        return (
          <TouchableOpacity style={styles.primaryBtn} onPress={onPickup}>
            <Text style={styles.primaryText}>Confirm Pickup</Text>
          </TouchableOpacity>
        );

      case "picked_up":
        return (
          <>
            <TouchableOpacity style={styles.photoBtn}>
              <Ionicons name="camera-outline" size={18} />
              <Text style={styles.photoText}>Click Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryBtn} onPress={onDeliver}>
              <Text style={styles.primaryText}>Order Delivered</Text>
            </TouchableOpacity>
          </>
        );

      case "delivered":
        return (
          <TouchableOpacity>
            <Text style={styles.link}>Track delivery address</Text>
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };
  const payment = order.payment || {};

  const isCOD = payment.mode === "cod";
  const isPaid = payment.status === "paid";
  const Divider = () => <View style={styles.divider} />;
  return (
    <View style={styles.card}>
      {/* 🔝 HEADER */}
      <View style={styles.headerRow}>
        <Text style={styles.orderNo}>Order #{order?.orderId}</Text>
        <Text style={styles.statusBadge}>{status}</Text>
      </View>

      {/* ⏱ META INFO */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={16} color="#22C55E" />
          <Text style={styles.infoLabel}>
            {" "}
            {status === "picked" ? "Deliver timeline" : "Pickup timeline"}
          </Text>
        </View>
        <Text style={styles.infoValue}>
          {" "}
          {distanceInfo?.durationText || "--"}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={16} color="#22C55E" />
          <Text style={styles.infoLabel}>
            {status === "picked" ? "Deliver distance" : "Pickup distance"}
          </Text>
        </View>
        <Text style={styles.infoValue}>
          {" "}
          {distanceInfo?.distanceText || "--"}
        </Text>
      </View>

      {/* 🍴 RESTAURANT */}
      {order.restaurant && (
        <>
          <View style={styles.section}>
            <Image
              source={{
                uri: order.restaurant.image || "https://i.pravatar.cc/300",
              }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{order.restaurant?.name}</Text>
              {order.restaurant && (
                <Text style={styles.sub}>{order.restaurant?.address}</Text>
              )}
            </View>
          </View>
          <Divider />
        </>
      )}

      {/* 💳 PAYMENT */}
      <View style={styles.paymentRow}>
        {isCOD ? (
          <>
            <MaterialIcons name="payments" size={18} color="#F97316" />
            <Text style={styles.codText}>
              ₹{payment.totalAmount} Cash on delivery
            </Text>
          </>
        ) : (
          <>
            <MaterialIcons name="verified" size={18} color="#22C55E" />
            <Text style={styles.paidText}>Paid</Text>
          </>
        )}

        <Text style={styles.earning}>You Get : ₹{payment?.deliveryFee}</Text>
      </View>
      <Divider />

      {/* 🏠 DELIVERY */}
      {order.customer && (
        <>
          <View style={styles.deliveryRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heading}>Delivery Address</Text>
              <Text style={styles.sub}>{order.customer?.address}</Text>
            </View>

            <TouchableOpacity onPress={callCustomer} style={styles.callBtn}>
              <Ionicons name="call-outline" size={20} color="#16A34A" />
            </TouchableOpacity>
          </View>
          <Divider />
        </>
      )}

      {/* 📜 INSTRUCTIONS */}
      <TouchableOpacity
        style={styles.rowBetween}
        onPress={() => setShowInstructions(!showInstructions)}
      >
        <Text style={styles.heading}>Delivery Instructions</Text>
        <Ionicons
          name={showInstructions ? "chevron-up" : "chevron-down"}
          size={20}
        />
      </TouchableOpacity>

      {showInstructions && (
        <View style={styles.instructionBox}>
          <Text style={styles.sub}>Leave at door</Text>
        </View>
      )}

      {/* 📸 PHOTO */}
      {status === "picked" && (
        <TouchableOpacity style={styles.photoBtn}>
          <Ionicons name="camera-outline" size={18} />
          <Text style={styles.photoText}>Upload Proof</Text>
        </TouchableOpacity>
      )}

      <View style={styles.bottom}>
        <OrderActions
          status={status}
          onAccept={handleAccept}
          onReject={handleReject}
          onPickup={() => console.log("pickup")}
          onDeliver={() => console.log("deliver")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    margin: 10,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderNo: {
    fontWeight: "700",
    fontSize: 15,
  },

  statusBadge: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 12,
  },

  metaRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },

  meta: {
    fontSize: 12,
    color: "#666",
  },

  divider: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#E5E7EB",
    marginVertical: 12,
  },

  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.round,
  },

  deliveryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  callBtn: {
    backgroundColor: "#F0FDF4",
    padding: 8,
    borderRadius: 20,
  },

  instructionBox: {
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
  },

  sub: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },

  heading: {
    fontSize: 13,
    fontWeight: "600",
  },

  paymentStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  paidText: {
    color: "#16A34A",
    fontWeight: "600",
  },

  codText: {
    color: "#F59E0B",
    fontWeight: "600",
  },

  earning: {
    fontWeight: "700",
    fontSize: 14,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  infoLabel: {
    fontSize: 13,
    color: "#16A34A",
    fontWeight: "500",
  },

  infoValue: {
    fontSize: 13,
    color: "#444",
  },

  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  divider: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#E5E7EB",
    marginVertical: 14,
  },

  primaryBtn: {
    backgroundColor: "#4CAF50",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  acceptBtn: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  rejectBtn: {
    flex: 1,
    backgroundColor: "#EF4444",
    padding: 14,
    color: Colors.textLight,
    borderRadius: 12,
    alignItems: "center",
  },

  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#4CAF50",
    padding: 12,
    borderRadius: 20,
    marginTop: 10,
  },
});
