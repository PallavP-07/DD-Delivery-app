import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, Radius } from "../../theme";
import * as Linking from "expo-linking";
import { useLocationStore } from "../../store/locationStore";
import { useEffect, useState } from "react";
import { getDistanceAndTime } from "../../utils/distancFinder";
import { useDeliveryStore } from "../../store/orderStore";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";

export default function OrderCard({ order }) {
  const { status, statusMeta } = order;
  const [showInstructions, setShowInstructions] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState(null);
const [deliveryImage, setDeliveryImage] = useState(null);
  const currentLocation = useLocationStore((s) => s.currentLocation);

  const pickupOrder = useDeliveryStore((s) => s.pickupOrder);
  const acceptOrder = useDeliveryStore((s) => s.acceptOrder);
  const rejectOrder = useDeliveryStore((s) => s.rejectOrder);
  const completeOrder = useDeliveryStore((s) => s.completeOrder);
  const loading = useDeliveryStore((s) => s.loading);

  const isPicked = status === "picked_up";
  const isTooFar = distanceInfo?.distanceValue > 200;

  /* ---------------- 📞 CALL ---------------- */
  const handleCall = () => {
    const phone = isPicked
      ? order.customer?.phone
      : order.restaurant?.phone;

    if (phone) Linking.openURL(`tel:${phone}`);
  };

  /* ---------------- 📍 DISTANCE ---------------- */
  useEffect(() => {
    if (!currentLocation) return;

    const fetchDistance = async () => {
      const origin = {
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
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
  }, [currentLocation]);

  /* ---------------- ACTIONS ---------------- */

  const openCamera = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    Toast.show({ type: "error", text1: "Camera permission required" });
    return;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.7,
  });

  if (!result.canceled) {
    setDeliveryImage(result.assets[0]);
  }
};


  const handleAccept = async () => {
    if (!currentLocation) return;
console.log(order.orderId,order.raw.branch_id)
    await acceptOrder({
      order_id: order?.orderId,
      branch_id: order.raw?.branch_id,
      action: "accept",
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

    if (isTooFar) {
      Toast.show({ type: "error", text1: "Too far from restaurant" });
      return;
    }

    try {
      setPickupLoading(true);

      await pickupOrder({
        order_id: order.orderId,
        branch_id: order.raw?.branch_id,
      });

      Toast.show({ type: "success", text1: "Order picked up" });
    } catch (e) {
      Toast.show({ type: "error", text1: "Pickup failed" });
    } finally {
      setPickupLoading(false);
    }
  };

  const appendFile = (formData, key, file) => {
  if (!file?.uri) return;

  formData.append(key, {
    uri:
      Platform.OS === "android"
        ? file.uri
        : file.uri.replace("file://", ""),
    name: file.fileName || file.name || `${key}.jpg`,
    type: file.type || "image/jpeg",
  });
};
const handleDelivery = async () => {
  if (deliveryLoading) return;

  if (!deliveryImage) {
    Toast.show({ type: "error", text1: "Please capture delivery image" });
    return;
  }

  if (isTooFar) {
    Toast.show({ type: "error", text1: "Too far to deliver" });
    return;
  }

  try {
    setDeliveryLoading(true);

    const formData = new FormData();

    formData.append("order_id", Number(order.orderId));
    formData.append("branch_id", order.raw?.branch_id);

    // 🔥 SAME AS DOCUMENT FLOW
    appendFile(formData, "delivery_image", deliveryImage);

    console.log("FORM DATA READY", formData);

    await completeOrder(formData);

    Toast.show({ type: "success", text1: "Order delivered" });

    setDeliveryImage(null);
  } catch (e) {
    console.log("DELIVERY ERROR", e);
    Toast.show({ type: "error", text1: "Delivery failed" });
  } finally {
    setDeliveryLoading(false);
  }
};

  /* ---------------- STATUS ACTIONS ---------------- */
console.log(status)
  const OrderActions = () => {
    switch (status) {
      case "pending":
        return (
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={handleReject}
              activeOpacity={0.8}
            >
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={handleAccept}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.acceptText}>
                {loading ? "Accepting..." : "Accept"}
              </Text>
            </TouchableOpacity>
          </View>
        );

      case "on_way":
        return (
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              isTooFar && styles.disabledBtn,
            ]}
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
    <View>
      {/* 📸 IMAGE PICK */}
      <TouchableOpacity
        style={styles.imagePicker}
        onPress={openCamera}
        activeOpacity={0.8}
      >
        {deliveryImage ? (
          <>
          <TouchableOpacity onPress={() => setDeliveryImage(null)}>
  <Text style={{ color: "red", marginTop: 6 }}>Remove</Text>
</TouchableOpacity>
<Image
  source={{ uri: deliveryImage.uri }}
  style={styles.previewImage}
/>
          </>
        ) : (
          <Text style={styles.imageText}>📸 Capture Delivery Image</Text>
        )}
      </TouchableOpacity>

      {/* 🚚 DELIVERY BUTTON */}
      <TouchableOpacity
        style={[
          styles.primaryBtn,
          (isTooFar || !deliveryImage) && styles.disabledBtn,
        ]}
        onPress={handleDelivery}
        disabled={deliveryLoading || isTooFar || !deliveryImage}
      >
        <Text style={styles.primaryText}>
          {deliveryLoading
            ? "Delivering..."
            : !deliveryImage
            ? "Capture Image First"
            : isTooFar
            ? "Too far to deliver"
            : "Mark as Delivered"}
        </Text>
      </TouchableOpacity>
    </View>
  );
      default:
        return null;
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{order.orderId}</Text>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusMeta.color + "20" },
          ]}
        >
          <Text style={[styles.statusText, { color: statusMeta.color }]}>
            {statusMeta.label}
          </Text>
        </View>
      </View>

      {/* DISTANCE */}
      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={16} color={Colors.darkGreen} />
        <Text style={styles.infoText}>
          {isPicked ? "Delivery time" : "Pickup time"}:
        </Text>
        <Text style={styles.infoValue}>
          {distanceInfo ? distanceInfo.durationText : "Calculating..."}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color={Colors.darkGreen} />
        <Text style={styles.infoText}>
          {isPicked ? "Delivery distance" : "Pickup distance"}:
        </Text>
        <Text style={styles.infoValue}>
          {distanceInfo ? distanceInfo.distanceText : "Calculating..."}
        </Text>
      </View>

      {/* RESTAURANT */}
      {!isPicked && (
        <>
          <Divider />
          <View style={styles.section}>
            <Image
              source={{ uri: order.restaurant?.image }}
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{order.ui.title}</Text>
              <Text style={styles.sub}>{order.ui.itemCount}</Text>
              <Text style={styles.sub}>{order.restaurant.address}</Text>
            </View>
          </View>
        </>
      )}

      {/* PAYMENT */}
      <Divider />
      <View style={styles.paymentRow}>
        <View style={styles.row}>
          <MaterialIcons name="payments" size={18} color={Colors.warning} />
          <Text style={styles.codText}>{order.ui.amount}</Text>
        </View>

        <Text style={styles.earning}>
          You Get ₹{order.summary.deliveryFee}
        </Text>
      </View>

      {/* CUSTOMER */}
      <Divider />
      <View style={styles.section}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{order.customer.name}</Text>
          <Text style={styles.sub}>{order.customer.address}</Text>
        </View>

        <TouchableOpacity
          onPress={handleCall}
          style={styles.callBtn}
          activeOpacity={0.7}
        >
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
            {order.customer.instructions?.length
              ? order.customer.instructions.join(", ")
              : "No instructions"}
          </Text>
        </View>
      )}

      {/* ACTIONS */}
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 12,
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
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },

  disabledBtn: {
    backgroundColor: "#ccc",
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
  imagePicker: {
  borderWidth: 1.5,
  borderColor: "#ddd",
  borderStyle: "dashed",
  borderRadius: 12,
  padding: 16,
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 12,
  backgroundColor: "#fafafa",
},

imageText: {
  color: "#666",
  fontSize: 14,
},

previewImage: {
  width: "100%",
  height: 140,
  borderRadius: 10,
},
});