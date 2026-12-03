import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle, Radius } from "../../theme";
import * as Linking from "expo-linking";
import { useLocationStore } from "../../store/locationStore";
import { useEffect, useState } from "react";
import { getDistanceAndTime } from "../../utils/distancFinder";
import { useDeliveryStore } from "../../store/orderStore";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";
import SelectionItem from "../common/selections/SelectionItem";
import { router } from "expo-router";
import { joinOrder, leaveOrder } from "../../service/socket";
import { stopOrderAlert } from "../../service/orderSound";
import { fs } from "../../utils/scale";

export default function OrderCard({ order }) {
  const { status, statusMeta, dispatchId, payment } = order;
  const isPaid = payment?.status === "paid";
  const [showInstructions, setShowInstructions] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState(null);
  const [deliveryImage, setDeliveryImage] = useState(null);
  const [showItems, setShowItems] = useState(false);
  const [amountCollected, setAmountCollected] = useState(isPaid);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageConfirmed, setImageConfirmed] = useState(false);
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
    const phone = isPicked ? order.customer?.phone : order.restaurant?.phone;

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
    if (imageLoading) return;

    try {
      setImageLoading(true);

      const { granted } = await ImagePicker.requestCameraPermissionsAsync();

      if (!granted) {
        Toast.show({
          type: "error",
          text1: "Camera permission denied",
        });
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.7,
        allowsEditing: false,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      setDeliveryImage({
        uri: asset.uri,
        name: asset.fileName || `delivery_${Date.now()}.jpg`,
        type: "image/jpeg",
      });

      setImageConfirmed(false);
    } catch (error) {
      console.log(error);
    } finally {
      setImageLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!currentLocation) return;
    console.log(order.orderId, order.raw.branch_id);
    await acceptOrder({
      order_id: order?.orderId,
      branch_id: order.raw?.branch_id,
      dispatchId,
      action: "accept",
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
    });
    joinOrder(dispatchId);
    stopOrderAlert();
  };

  const handleReject = async () => {
    if (!currentLocation) return;

    await rejectOrder({
      order_id: order?.orderId,
      branch_id: order.raw?.branch_id,
      dispatchId,
      action: "reject",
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
        Platform.OS === "android" ? file.uri : file.uri.replace("file://", ""),
      name: file.name || `upload.jpg`,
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
      formData.append(
        "is_amount_collected",
        isPaid ? 1 : amountCollected ? 1 : 0,
      );
      // 🔥 SAME AS DOCUMENT FLOW
      appendFile(formData, "delivery_image", deliveryImage);

      console.log("DELIVERY IMAGE >>>", deliveryImage);

      console.log("FORM DATA CHECK >>>", {
        uri: deliveryImage?.uri,
        name: deliveryImage?.name,
        type: deliveryImage?.type,
      });
      console.log("FORM DATA READY", formData);

      await completeOrder(formData);

      Toast.show({ type: "success", text1: "Order delivered" });
      leaveOrder(order.orderId);
      setTimeout(() => {
        router.push("/orders");
      }, 300);
    } catch (e) {
      console.log("DELIVERY ERROR", e);
      Toast.show({ type: "error", text1: "Delivery failed" });
    } finally {
      setDeliveryLoading(false);
    }
  };

  const isDisabled =
    deliveryLoading ||
    isTooFar ||
    !deliveryImage ||
    (!isPaid && !amountCollected);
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
            style={[styles.primaryBtn, isTooFar && styles.disabledBtn]}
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
            {/* 📸 IMAGE PICKER */}
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={!deliveryImage ? openCamera : undefined}
              activeOpacity={0.85}
              disabled={imageLoading}
            >
              {imageLoading ? (
                <View style={styles.cameraBox}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={styles.imageText}>Opening camera...</Text>
                </View>
              ) : deliveryImage ? (
                <View style={{ width: "100%" }}>
                  <Image
                    source={{ uri: deliveryImage.uri }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />

                  <View style={styles.previewActions}>
                    <TouchableOpacity
                      style={styles.retakeBtn}
                      onPress={openCamera}
                    >
                      <MaterialIcons name="camera-alt" size={18} color="#fff" />
                      <Text style={styles.actionBtnText}>Retake</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => setDeliveryImage(null)}
                    >
                      <MaterialIcons
                        name="delete-outline"
                        size={18}
                        color="#fff"
                      />
                      <Text style={styles.actionBtnText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.cameraBox}>
                  <MaterialIcons
                    name="camera-alt"
                    size={36}
                    color={Colors.primary}
                  />

                  <Text style={styles.captureTitle}>
                    Capture Delivery Proof
                  </Text>

                  <Text style={styles.captureSubTitle}>
                    Take a clear photo of the delivered order
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {!isPaid && (
              <View style={styles.paymentBox}>
                <Text style={styles.sectionTitle}>Collect Payment</Text>

                <SelectionItem
                  label={`I have collected ₹${order.ui.amount}`}
                  selected={amountCollected}
                  onPress={() => setAmountCollected(!amountCollected)}
                />
              </View>
            )}

            {/* 🚚 DELIVERY BUTTON */}
            <TouchableOpacity
              style={[styles.primaryBtn, isDisabled && styles.disabledBtn]}
              onPress={handleDelivery}
              disabled={isDisabled}
            >
              {deliveryLoading ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.primaryText}>Delivering...</Text>
                </View>
              ) : (
                <Text style={styles.primaryText}>
                  {isTooFar
                    ? "Too far to deliver"
                    : !deliveryImage
                      ? "Capture image first"
                      : !isPaid && !amountCollected
                        ? "Collect payment first"
                        : "Mark as Delivered"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };
  const getItemsPreview = (items = []) => {
    if (!items.length) return "No items";

    const firstTwo = items.slice(0, 2);
    const remaining = items.length - 2;

    let text = firstTwo.map((i) => `${i.quantity}x ${i.name}`).join(", ");

    if (remaining > 0) {
      text += ` +${remaining} more`;
    }

    return text;
  };
  /* ---------------- UI ---------------- */

  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{order.dispatchId}</Text>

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
      <Divider />

      <TouchableOpacity
        style={styles.rowBetween}
        onPress={() => setShowItems(!showItems)}
      >
        <Text style={styles.heading}>
          {" "}
          Ordered Items ({order.summary.totalItems})
        </Text>

        <Ionicons name={showItems ? "chevron-up" : "chevron-down"} size={18} />
      </TouchableOpacity>

      {/* 🔹 COLLAPSED */}
      {/* {!showItems && (
        <Text style={styles.itemsPreview}>{getItemsPreview(order.items)}</Text>
      )} */}

      {/* 🔹 EXPANDED */}
      {showItems && (
        <View style={styles.itemsContainer}>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemQty}>{item.quantity}x</Text>
              <Text style={styles.itemName}>{item.name}</Text>
            </View>
          ))}
        </View>
      )}
      {/* PAYMENT */}
      <Divider />
      <View style={styles.paymentRow}>
        <View style={styles.row}>
          <MaterialIcons
            name={isPaid ? "check-circle" : "payments"}
            size={18}
            color={isPaid ? Colors.success : Colors.warning}
          />

          <Text
            style={[
              styles.codText,
              { color: isPaid ? Colors.success : Colors.warning },
            ]}
          >
            {isPaid ? "Paid" : "Pending"} • ₹{order.ui.amount}
          </Text>
        </View>
        <View style={styles.earningBox}>
          <MaterialIcons name="account-balance-wallet" size={16} color="#fff" />
          <Text style={styles.earningText}>₹{order.summary.deliveryFee}</Text>
        </View>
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
      <Divider />
      {/* INSTRUCTIONS */}
      <TouchableOpacity
        style={styles.rowBetween}
        onPress={() => setShowInstructions(!showInstructions)}
      >
        <Text style={styles.heading}>Delivery Instructions</Text>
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
    fontSize: fs(15),
    fontWeight: "700",
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: fs(12),
    fontWeight: "600",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },

  infoText: {
    fontSize: fs(13),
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
    fontSize: fs(15),
    fontWeight: "600",
  },

  sub: {
    fontSize: fs(13),
    color: "#6B7280",
    marginTop: 2,
  },

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  codText: {
    fontSize: fs(14),
    fontWeight: "600",
    marginLeft: 6,
  },

  earningBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary, // strong highlight
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },

  earningText: {
    color: "#fff",
    fontSize: fs(14),
    fontFamily: fontStyle.bold,
    marginLeft: 4,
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
    fontSize: fs(13),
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

  imageText: {
    color: "#666",
    fontSize: fs(14),
  },

  paymentBox: {
    backgroundColor: "#f9fefb",
    borderWidth: 1,
    borderColor: "#d1fae5",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.darkGreen,
  },

  imagePicker: {
    borderWidth: 1.5,
    borderColor: Colors.green300,
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    backgroundColor: "#f9fefb",
  },

  imageText: {
    fontSize: fs(13),
    color: Colors.darkGreen,
  },

  removeText: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
    fontSize: fs(16),
  },

  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  disabledBtn: {
    backgroundColor: "#cbd5e1",
  },

  primaryText: {
    color: "#fff",
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },
  itemsPreview: {
    fontSize: fs(13),
    color: "#555",
    marginTop: 6,
  },

  itemsContainer: {
    marginTop: 8,
    backgroundColor: "#f9fafb",
    borderRadius: 10,
    padding: 10,
  },

  itemRow: {
    flexDirection: "row",
    marginBottom: 4,
  },

  itemQty: {
    fontWeight: "700",
    marginRight: 6,
    color: Colors.darkGreen,
  },

  itemName: {
    flex: 1,
    color: "#333",
  },

  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
  },

  previewActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  retakeBtn: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  removeBtn: {
    flex: 1,
    height: 44,
    backgroundColor: "#ef4444",
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  actionBtnText: {
    color: "#fff",
    fontSize: fs(14),
    fontWeight: "600",
    marginLeft: 6,
  },

  captureTitle: {
    marginTop: 10,
    fontSize: fs(15),
    fontWeight: "700",
    color: Colors.darkGreen,
  },

  captureSubTitle: {
    marginTop: 4,
    fontSize: fs(12),
    color: "#64748b",
    textAlign: "center",
  },

  cameraBox: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 150,
  },
});
