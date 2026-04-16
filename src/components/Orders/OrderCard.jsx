import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, Radius } from "../../theme";
import * as Linking from "expo-linking";
import { useLocationStore } from "../../store/locationStore";
import { useEffect, useState } from "react";
import { getDistanceAndTime } from "../../utils/distancFinder";
import { useDeliveryStore } from "../../store/orderStore";
import Toast from "react-native-toast-message";

export default function OrderCard({ order }) {
  const { status, statusMeta } = order;

  const [showInstructions, setShowInstructions] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState(null);
  const currentLocation = useLocationStore((s) => s.currentLocation);
  const pickupOrder = useDeliveryStore((s) => s.pickupOrder);
  const acceptOrder = useDeliveryStore((s) => s.acceptOrder);
  const rejectOrder = useDeliveryStore((s) => s.rejectOrder);
  const loading = useDeliveryStore((s) => s.loading);

  const isPicked = status === "picked_up";
  const isTooFar = distanceInfo?.distanceValue > 100;
  /* ---------------- 📞 CALL ---------------- */
  const handleCall = () => {
    const phone = isPicked ? order.customer?.phone : order.restaurant?.phone;

    if (phone) Linking.openURL(`tel:${phone}`);
  };

  /* ---------------- 📍 DISTANCE ---------------- */
  useEffect(() => {
    if (!currentLocation) return;

    const fetchDistance = async () => {
      const origin = {
        lat: order.delivery.location.lat,
        lng: order.delivery.location.lng,
      };

      const target = isPicked ? order.customer : order.restaurant;

      const destination = {
        lat: Number(target?.location?.lat),
        lng: Number(target?.location?.lng),
      };

      if (!destination.lat || !destination.lng) return;

      const result = await getDistanceAndTime(origin, destination);
      if (result) setDistanceInfo(result);
    };

    fetchDistance();
  }, [currentLocation, status]);

  /* ---------------- ACTIONS ---------------- */
  const OrderActions = () => {
    switch (status) {
      case "pending":
        return (
          <View style={styles.row}>
            <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
              <Text style={styles.acceptText}>
                {loading ? "Accepting..." : "Accept"}
              </Text>
            </TouchableOpacity>
          </View>
        );

      case "on_the_way":
        return (
          <TouchableOpacity
            style={[styles.primaryBtn, isTooFar && { backgroundColor: "#ccc" }]}
            onPress={handlePickup}
            disabled={pickupLoading || isTooFar}
          >
            <Text style={styles.primaryText}>
              {pickupLoading
                ? "Confirming..."
                : isTooFar
                  ? "Too far to pickup"
                  : "Confirm Pickup"}
            </Text>
          </TouchableOpacity>
        );

      case "picked_up":
        return (
          <TouchableOpacity
            style={[styles.primaryBtn, isTooFar && { backgroundColor: "#ccc" }]}
            onPress={handleDelivery}
            disabled={deliveryLoading || isTooFar}
          >
            <Text style={styles.primaryText}>
              {deliveryLoading
                ? "Delivering..."
                : isTooFar
                  ? "Too far to deliver"
                  : "Mark as Delivered"}
            </Text>
          </TouchableOpacity>
        );

      default:
        return null;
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

  const handlePickup = async () => {
    if (pickupLoading) return;
    if (distanceInfo?.distanceValue > 200) {
      alert("You are too far from restaurant");
      return;
    }
    try {
      setPickupLoading(true);

      await pickupOrder({
        order_id: order.orderId,
        branch_id: order.raw?.branch_id,
      });

      // optional: toast / feedback
      Toast.show({
        type: "success",
        text1: "Order picked up",
      });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Pickup error",
      });
      console.log("❌ Pickup error", e);
    } finally {
      setPickupLoading(false);
    }
  };

  const handleDelivery = async () => {
    try {
      const res = await completeOrder({});
    } catch (e) {
      console.log(e);
    }
  };
  /* ---------------- UI ---------------- */
  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{order.orderId}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{statusMeta?.label}</Text>
        </View>
      </View>

      {/* DISTANCE INFO */}
      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={16} color={Colors.darkGreen} />
        <Text style={styles.infoText}>
          {isPicked ? "Delivery time" : "Pickup time"}:
        </Text>
        <Text style={styles.infoValue}>
          {distanceInfo?.durationText || "--"}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color={Colors.darkGreen} />
        <Text style={styles.infoText}>
          {isPicked ? "Delivery distance" : "Pickup distance"}:
        </Text>
        <Text style={styles.infoValue}>
          {distanceInfo?.distanceText || "--"}
        </Text>
      </View>

      {/* RESTAURANT */}
      {!isPicked && order.restaurant && (
        <>
          <Divider />
          <View style={styles.section}>
            <Image
              source={{
                uri: order.restaurant?.image || "https://i.pravatar.cc/300",
              }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                {order.restaurant?.name || "Restaurant"}
              </Text>
              <Text style={styles.sub}>
                {order.restaurant?.address || "No address"}
              </Text>
            </View>
          </View>
        </>
      )}

      {/* PAYMENT */}
      <Divider />
      <View style={styles.paymentRow}>
        <View style={styles.row}>
          <MaterialIcons name="payments" size={18} color={Colors.warning} />
          <Text style={styles.codText}> ₹{order.summary?.grandTotal || 0}</Text>
        </View>

        <Text style={styles.earning}>
          You Get ₹{order.summary?.deliveryFee || 0}
        </Text>
      </View>

      {/* CUSTOMER */}
      <Divider />
      <View style={styles.section}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{order.customer?.name || "Customer"}</Text>
          <Text style={styles.sub}>
            {order.customer?.address || "No address"}
          </Text>
        </View>

        <TouchableOpacity onPress={handleCall} style={styles.callBtn}>
          <Ionicons name="call-outline" size={20} color="#16A34A" />
        </TouchableOpacity>
      </View>

      {/* INSTRUCTIONS */}
      <TouchableOpacity
        style={styles.rowBetween}
        onPress={() => setShowInstructions(!showInstructions)}
      >
        <Text style={styles.heading}>Instructions</Text>
        <Ionicons
          name={showInstructions ? "chevron-up" : "chevron-down"}
          size={18}
        />
      </TouchableOpacity>

      {showInstructions && (
        <View style={styles.instructionBox}>
          <Text style={styles.sub}>
            {order.customer?.instructions?.length
              ? order.customer.instructions.join(", ")
              : "No instructions"}
          </Text>
        </View>
      )}

      <View style={{ marginTop: 20 }}>
        <OrderActions />
      </View>
    </View>
  );
}

/* ---------------- DIVIDER ---------------- */
const Divider = () => <View style={styles.divider} />;

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 20,
    margin: 10,
    borderWidth: 1.5,
    borderColor: Colors.gray100,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  orderId: {
    fontSize: 15,
    fontWeight: "700",
  },

  statusBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 12,
    color: "#2E7D32",
    fontWeight: "600",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },

  infoText: {
    fontSize: 13,
    color: "#444",
  },

  infoValue: {
    marginLeft: "auto",
    fontWeight: "600",
  },

  divider: {
    height: 1,
    backgroundColor: "#EEF2F7",
    marginVertical: 14,
  },

  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.round,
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

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  codText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },

  earning: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.darkGreen,
  },

  callBtn: {
    backgroundColor: "#F0FDF4",
    padding: 10,
    borderRadius: 20,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  heading: {
    fontSize: 13,
    fontWeight: "600",
  },

  instructionBox: {
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },

  primaryBtn: {
    backgroundColor: Colors.darkGreen,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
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
    borderRadius: 12,
    alignItems: "center",
  },

  acceptText: {
    color: Colors.darkGreen,
    fontWeight: "600",
  },

  rejectText: {
    color: "#fff",
    fontWeight: "600",
  },
});
