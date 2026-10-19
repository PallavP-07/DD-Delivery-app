import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useTiffinStore } from "../../src/store/tiffinStore";

const C = {
  bg: "#F5F7FB",
  white: "#FFFFFF",
  text: "#101828",
  sub: "#667085",
  muted: "#98A2B3",
  line: "#EAECF0",
  green: "#16834A",
  greenDark: "#116B3B",
  greenSoft: "#EAF7EF",
  blue: "#2563EB",
  blueSoft: "#EFF6FF",
  amber: "#B7791F",
  amberSoft: "#FFF7E6",
  red: "#D92D20",
  redSoft: "#FEF3F2",
  shadow: "#101828",
};

const STATUS = {
  pending: {
    label: "Awaiting pickup",
    color: C.amber,
    bg: C.amberSoft,
    icon: "time-outline",
  },
  await_pickup: {
    label: "Awaiting pickup",
    color: C.amber,
    bg: C.amberSoft,
    icon: "time-outline",
  },
  picked_up: {
    label: "Picked up",
    color: C.blue,
    bg: C.blueSoft,
    icon: "bicycle-outline",
  },
  out_for_delivery: {
    label: "Out for delivery",
    color: C.blue,
    bg: C.blueSoft,
    icon: "bicycle-outline",
  },
  delivered: {
    label: "Delivered",
    color: C.green,
    bg: C.greenSoft,
    icon: "checkmark-circle-outline",
  },
};

const normalizeStatus = (status) => {
  const value = String(status || "")
    .toLowerCase()
    .trim();

  if (value === "await_pickup" || value === "pending") {
    return "pending";
  }

  if (value === "picked_up" || value === "out_for_delivery") {
    return "picked_up";
  }

  if (value === "delivered") {
    return "delivered";
  }

  return "pending";
};

const safeText = (value, fallback = "Not available") => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return fallback;
  }

  return String(value);
};

function parseOrder(raw) {
  if (!raw) return null;

  try {
    let parsed = typeof raw === "string" ? JSON.parse(raw) : raw;

    // Support either the order object or { data: orderObject }.
    if (typeof parsed?.data === "string") {
      parsed = JSON.parse(parsed.data);
    } else if (
      parsed?.data &&
      typeof parsed.data === "object" &&
      !Array.isArray(parsed.data)
    ) {
      parsed = parsed.data;
    }

    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    console.log("ORDER PARSE ERROR:", error);
    return null;
  }
}

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  if (!value) return null;

  // Parse YYYY-MM-DD as a local date to avoid UTC date shifting.
  const match = String(value)
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (match) {
    const [, year, month, day] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));

    // Reject invalid dates such as February 31.
    if (
      date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 ||
      date.getDate() !== Number(day)
    ) {
      return null;
    }

    return date;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatIndianDate(value, options = {}) {
  const date = parseDate(value);

  if (!date) return "Date not available";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...options,
    }).format(date);
  } catch {
    return date.toLocaleDateString("en-IN");
  }
}

function formatIndianTime(value) {
  if (!value) return "Time not set";

  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);

    if (hour > 23 || minute > 59) return raw;

    const date = new Date();
    date.setHours(hour, minute, 0, 0);

    try {
      return new Intl.DateTimeFormat("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(date);
    } catch {
      return `${((hour + 11) % 12) + 1}:${match[2]} ${
        hour >= 12 ? "PM" : "AM"
      }`;
    }
  }

  const date = parseDate(value);

  if (date) {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(date);
    } catch {
      // Return the original API value below.
    }
  }

  return raw;
}

function SectionTitle({ title, subtitle, right }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>

        {!!subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
      </View>

      {right}
    </View>
  );
}

function AddressRow({ icon, label, address, tint }) {
  return (
    <View style={styles.addressRow}>
      <View style={[styles.addressIcon, { backgroundColor: `${tint}14` }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.addressLabel}>{label}</Text>
        <Text style={styles.addressText}>
          {safeText(address, "Address not added")}
        </Text>
      </View>
    </View>
  );
}

function ActionTile({ icon, label, tint, onPress, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        {
          backgroundColor: `${tint}0D`,
          borderColor: `${tint}25`,
        },
        pressed && !disabled && { opacity: 0.75 },
        disabled && { opacity: 0.4 },
      ]}
    >
      <View style={[styles.actionIcon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={19} color={C.white} />
      </View>

      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function DeliveryStepper({ status }) {
  const current = status === "pending" ? 0 : status === "picked_up" ? 1 : 2;

  const steps = [
    { label: "Pickup pending", icon: "time-outline" },
    { label: "Picked up", icon: "bicycle-outline" },
    { label: "Delivered", icon: "checkmark" },
  ];

  return (
    <View style={styles.stepper}>
      {steps.map((step, index) => {
        const done = current >= index;

        return (
          <View key={step.label} style={styles.stepItem}>
            <View
              style={[
                styles.stepCircle,
                done ? styles.stepDone : styles.stepIdle,
              ]}
            >
              <Ionicons
                name={done ? "checkmark" : step.icon}
                size={15}
                color={done ? C.white : C.muted}
              />
            </View>

            <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>
              {step.label}
            </Text>

            {index < steps.length - 1 && (
              <View
                style={[
                  styles.stepConnector,
                  current > index && {
                    backgroundColor: C.green,
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function TiffinOrderScreen() {
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const rawData = Array.isArray(params.data) ? params.data[0] : params.data;

  const { pickupOrder, deliverOrder } = useTiffinStore();

  const order = useMemo(() => parseOrder(rawData), [rawData]);

  // Always show delivery dates in chronological order.
  const deliveries = useMemo(() => {
    if (!Array.isArray(order?.deliveries)) return [];

    return [...order.deliveries].sort((a, b) => {
      const dateA = String(a?.delivery_date || "");
      const dateB = String(b?.delivery_date || "");

      return dateA.localeCompare(dateB);
    });
  }, [order]);

  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Temporary screen-level overrides.
  // The backend remains the source of truth after reloading the order.
  const [deliveryOverrides, setDeliveryOverrides] = useState({});

  const todayKey = useMemo(() => getTodayKey(), []);

  // Select today's delivery first. If it doesn't exist,
  // select the nearest future delivery, not the last array item.
  const selectedDelivery = useMemo(() => {
    if (!deliveries.length) return null;

    const todaysDelivery = deliveries.find(
      (item) => item?.delivery_date === todayKey,
    );

    if (todaysDelivery) return todaysDelivery;

    const nextDelivery = deliveries.find(
      (item) => item?.delivery_date && item.delivery_date > todayKey,
    );

    if (nextDelivery) return nextDelivery;

    // If the entire subscription is in the past, show
    // its latest delivery without implying it is today's.
    return deliveries[deliveries.length - 1];
  }, [deliveries, todayKey]);

  const isTodayDelivery = selectedDelivery?.delivery_date === todayKey;

  const isUpcomingDelivery =
    !!selectedDelivery?.delivery_date &&
    selectedDelivery.delivery_date > todayKey;

  const selectedRawStatus = selectedDelivery
    ? (deliveryOverrides[selectedDelivery.id] ?? selectedDelivery.status)
    : null;

  const statusKey = normalizeStatus(selectedRawStatus);
  const currentStatus = STATUS[statusKey];

  const customerName = safeText(order?.user?.name, "Customer");

  // The API uses mobile, not phone.
  const customerPhone = safeText(order?.user?.mobile, "");

  // Use these fields if the backend includes a vendor contact number.
  const vendorPhone = safeText(order?.vendor_mobile || order?.vendor_phone, "");

  const customerAddress = safeText(
    order?.user?.address?.formatted_address,
    "Customer address not added",
  );

  const vendorAddress = safeText(
    order?.branch_address || order?.vendor_address,
    "Pickup address not added",
  );

  const vendorName = safeText(
    order?.branch_name || order?.vendor_name,
    "Tiffin vendor",
  );

  const deliveryTime = formatIndianTime(order?.tiffin?.time_slot_start);

  const deliveryEndTime = formatIndianTime(order?.tiffin?.time_slot_end);

  const meal = safeText(order?.tiffin?.selected_food, "Meal details not added");

  const orderId = safeText(id || order?.order_id, "—");

  const totalPayment = Number(order?.payment?.total_payment);

  const formattedPayment = Number.isFinite(totalPayment)
    ? `₹${totalPayment.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    : "Not available";

  const deliveredCount = deliveries.filter((item) => {
    const status = deliveryOverrides[item.id] ?? item.status;

    return normalizeStatus(status) === "delivered";
  }).length;

  const pendingCount = deliveries.length - deliveredCount;

  const progress = deliveries.length ? deliveredCount / deliveries.length : 0;

  const onRefresh = useCallback(() => {
    // This screen uses route params; a real data refresh requires
    // refetching the order from your API or store.
    setRefreshing(true);

    requestAnimationFrame(() => {
      setRefreshing(false);
    });
  }, []);

  const call = useCallback(async (phone) => {
    if (!phone) {
      Alert.alert(
        "Phone number unavailable",
        "No phone number has been added for this contact.",
      );
      return;
    }

    try {
      const url = `tel:${String(phone).replace(/[^\d+]/g, "")}`;

      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "Calling unavailable",
          "This device cannot open the phone dialler.",
        );
      }
    } catch {
      Alert.alert(
        "Unable to call",
        "Please try again from your phone dialler.",
      );
    }
  }, []);

  const openMap = useCallback(async () => {
    if (!customerAddress || customerAddress === "Customer address not added") {
      Alert.alert(
        "Address unavailable",
        "A customer delivery address has not been added yet.",
      );
      return;
    }

    try {
      const url =
        "https://www.google.com/maps/dir/?api=1&destination=" +
        encodeURIComponent(customerAddress);

      await Linking.openURL(url);
    } catch {
      Alert.alert("Unable to open maps", "Please try again in a moment.");
    }
  }, [customerAddress]);

  const handleMainAction = useCallback(async () => {
    if (!order || !selectedDelivery || actionLoading) return;

    if (!isTodayDelivery) {
      Alert.alert(
        "Delivery not scheduled for today",
        `This delivery is scheduled for ${formatIndianDate(
          selectedDelivery.delivery_date,
        )}. You can update its status on its scheduled date.`,
      );
      return;
    }

    if (statusKey === "delivered") return;

    const subscriptionOrderId = order.order_id || id;

    if (!subscriptionOrderId) {
      Alert.alert(
        "Order ID unavailable",
        "The order ID is missing. Please reopen the order.",
      );
      return;
    }

    setActionLoading(true);

    try {
      if (statusKey === "pending") {
        // Retains the original store contract: first argument
        // is the subscription order ID.
        await pickupOrder(subscriptionOrderId);

        setDeliveryOverrides((previous) => ({
          ...previous,
          [selectedDelivery.id]: "picked_up",
        }));
      } else if (statusKey === "picked_up") {
        await deliverOrder(subscriptionOrderId);

        setDeliveryOverrides((previous) => ({
          ...previous,
          [selectedDelivery.id]: "delivered",
        }));
      }
    } catch (error) {
      console.log("ORDER ACTION ERROR:", error);

      Alert.alert(
        "Could not update delivery",
        "The status update could not be confirmed. Please check the order and try again.",
      );
    } finally {
      setActionLoading(false);
    }
  }, [
    order,
    id,
    selectedDelivery,
    actionLoading,
    isTodayDelivery,
    statusKey,
    pickupOrder,
    deliverOrder,
  ]);

  if (!order) {
    return (
      <GradientScreen>
        <CommonHeader title="Order Details" />

        <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={30} color={C.greenDark} />
            </View>

            <Text style={styles.emptyTitle}>Order details unavailable</Text>

            <Text style={styles.emptyText}>
              This order may not have loaded correctly. Go back and open the
              order again.
            </Text>
          </View>
        </SafeAreaView>
      </GradientScreen>
    );
  }

  const deliveryHeading = !selectedDelivery
    ? "No delivery schedule available"
    : isTodayDelivery
      ? "Today's delivery"
      : isUpcomingDelivery
        ? "Next scheduled delivery"
        : "Most recent delivery";

  const canPerformAction =
    !!selectedDelivery && isTodayDelivery && statusKey !== "delivered";

  return (
    <GradientScreen>
      <CommonHeader title="Order Details" />

      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: Math.max(insets.bottom, 16) + 24,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={C.greenDark}
              colors={[C.greenDark]}
              progressBackgroundColor={C.white}
            />
          }
        >
          {/* ORDER HEADER */}
          <LinearGradient
            colors={["#FFFFFF", "#F5FBF7"]}
            style={styles.heroCard}
          >
            <View style={styles.heroTop}>
              <View style={styles.avatar}>
                <Ionicons name="person-outline" size={23} color={C.greenDark} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>CUSTOMER</Text>

                <Text style={styles.customerName} numberOfLines={2}>
                  {customerName}
                </Text>

                <Text style={styles.orderId}>Order #{orderId}</Text>
              </View>

              <View style={styles.subscriptionBadge}>
                <View style={styles.subscriptionDot} />
                <Text style={styles.subscriptionText}>
                  {safeText(order?.tiffin?.subscription_status, "Active")}
                </Text>
              </View>
            </View>

            <View style={styles.heroDivider} />

            <View style={styles.mealRow}>
              <View style={styles.mealIcon}>
                <Ionicons
                  name="restaurant-outline"
                  size={23}
                  color={C.greenDark}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>MEAL TYPE</Text>

                <Text style={styles.mealText}>{meal}</Text>

                <Text style={styles.mealSubtext}>
                  {order?.tiffin?.people ?? "—"} people
                </Text>
              </View>

              <View style={styles.paymentBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={C.greenDark}
                />
                <Text style={styles.paymentBadgeText}>
                  {safeText(order?.payment?.payment_status, "Unpaid")}
                </Text>
              </View>
            </View>

            <View style={styles.heroMetrics}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>TOTAL PAID</Text>
                <Text style={styles.metricValue}>{formattedPayment}</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metric}>
                <Text style={styles.metricLabel}>DELIVERY TIME</Text>
                <Text style={styles.metricValue}>{deliveryTime}</Text>
                <Text style={styles.metricHint}>Until {deliveryEndTime}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* SUBSCRIPTION PROGRESS */}
          <View style={styles.sectionCard}>
            <SectionTitle
              title="Subscription progress"
              subtitle="Overall delivery completion"
              right={
                <View style={styles.progressCountBadge}>
                  <Text style={styles.progressCountBadgeText}>
                    {deliveries.length
                      ? `${Math.round(progress * 100)}%`
                      : "0%"}
                  </Text>
                </View>
              }
            />

            <View style={styles.progressNumbers}>
              <View>
                <Text style={styles.progressBigNumber}>
                  {deliveredCount}
                  <Text style={styles.progressSmallNumber}>
                    {" "}
                    / {deliveries.length}
                  </Text>
                </Text>

                <Text style={styles.progressCaption}>Deliveries completed</Text>
              </View>

              <View style={styles.pendingSummary}>
                <View style={styles.pendingDot} />
                <Text style={styles.pendingSummaryText}>
                  {pendingCount} remaining
                </Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
              />
            </View>

            <View style={styles.subscriptionDates}>
              <View style={styles.subscriptionDateItem}>
                <Ionicons
                  name="calendar-outline"
                  size={15}
                  color={C.greenDark}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.subscriptionDateLabel}>START DATE</Text>
                  <Text style={styles.subscriptionDateValue}>
                    {formatIndianDate(order?.tiffin?.from_date)}
                  </Text>
                </View>
              </View>

              <View style={styles.subscriptionDateItem}>
                <Ionicons name="calendar" size={15} color={C.greenDark} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.subscriptionDateLabel}>END DATE</Text>
                  <Text style={styles.subscriptionDateValue}>
                    {formatIndianDate(order?.tiffin?.to_date)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* PICKUP AND DROP-OFF */}
          <View style={styles.sectionCard}>
            <SectionTitle
              title="Pickup & drop-off"
              subtitle="Vendor and customer addresses"
            />

            <AddressRow
              icon="storefront-outline"
              label={`PICKUP FROM · ${vendorName}`}
              address={vendorAddress}
              tint={C.greenDark}
            />

            <View style={styles.addressLine} />

            <AddressRow
              icon="location-outline"
              label="DELIVER TO"
              address={customerAddress}
              tint={C.blue}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.mapButton}
              onPress={openMap}
            >
              <Ionicons name="navigate-outline" size={17} color={C.greenDark} />

              <Text style={styles.mapButtonText}>Get directions</Text>

              <Ionicons name="arrow-up-right" size={16} color={C.greenDark} />
            </TouchableOpacity>
          </View>

          {/* SELECTED DAILY DELIVERY */}
          <View style={styles.sectionCard}>
            <SectionTitle
              title="Delivery status"
              subtitle={deliveryHeading}
              right={
                selectedDelivery ? (
                  <View
                    style={[
                      styles.statusMini,
                      { backgroundColor: currentStatus.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusMiniText,
                        { color: currentStatus.color },
                      ]}
                    >
                      {currentStatus.label}
                    </Text>
                  </View>
                ) : null
              }
            />

            {selectedDelivery ? (
              <>
                <View style={styles.selectedDateCard}>
                  <View style={styles.selectedDateIcon}>
                    <Ionicons
                      name="calendar-outline"
                      size={19}
                      color={C.greenDark}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedDateLabel}>
                      SELECTED DELIVERY DATE
                    </Text>

                    <Text style={styles.selectedDateValue}>
                      {formatIndianDate(selectedDelivery.delivery_date)}
                    </Text>

                    <Text style={styles.selectedDateSubtext}>
                      Delivery ID: {selectedDelivery.id ?? "—"}
                    </Text>
                  </View>

                  {isTodayDelivery && (
                    <View style={styles.todayBadge}>
                      <Text style={styles.todayBadgeText}>TODAY</Text>
                    </View>
                  )}
                </View>

                <DeliveryStepper status={statusKey} />

                {statusKey === "delivered" ? (
                  <View style={styles.completedBanner}>
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={C.greenDark}
                    />

                    <View style={{ flex: 1 }}>
                      <Text style={styles.completedTitle}>
                        Delivery completed
                      </Text>
                      <Text style={styles.completedText}>
                        This delivery has been marked as delivered.
                      </Text>
                    </View>
                  </View>
                ) : canPerformAction ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={actionLoading}
                    style={[
                      styles.primaryButton,
                      actionLoading && styles.buttonDisabled,
                    ]}
                    onPress={handleMainAction}
                  >
                    {actionLoading ? (
                      <ActivityIndicator color={C.white} size="small" />
                    ) : (
                      <Ionicons
                        name={
                          statusKey === "pending"
                            ? "bag-check-outline"
                            : "checkmark-circle-outline"
                        }
                        size={21}
                        color={C.white}
                      />
                    )}

                    <Text style={styles.primaryButtonText}>
                      {actionLoading
                        ? "Updating delivery..."
                        : statusKey === "pending"
                          ? "Confirm pickup"
                          : "Mark as delivered"}
                    </Text>

                    {!actionLoading && (
                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={C.white}
                      />
                    )}
                  </TouchableOpacity>
                ) : (
                  <View style={styles.scheduledNotice}>
                    <Ionicons
                      name="information-circle-outline"
                      size={21}
                      color={C.blue}
                    />

                    <View style={{ flex: 1 }}>
                      <Text style={styles.scheduledNoticeTitle}>
                        {isUpcomingDelivery
                          ? "Upcoming delivery"
                          : "Past delivery"}
                      </Text>

                      <Text style={styles.scheduledNoticeText}>
                        {isUpcomingDelivery
                          ? "Pickup and delivery actions will be available on the scheduled date."
                          : "This delivery is in the past. Check its status with the vendor if it is still pending."}
                      </Text>
                    </View>
                  </View>
                )}
              </>
            ) : (
              <View style={styles.emptyHistory}>
                <Ionicons
                  name="calendar-clear-outline"
                  size={27}
                  color={C.muted}
                />
                <Text style={styles.emptyHistoryTitle}>
                  No delivery schedule
                </Text>
                <Text style={styles.emptyHistoryText}>
                  Daily delivery records have not been provided for this
                  subscription.
                </Text>
              </View>
            )}
          </View>

          {/* CONTACT ACTIONS */}
          <View style={styles.sectionCard}>
            <SectionTitle
              title="Quick actions"
              subtitle="Contact the people involved"
            />

            <View style={styles.actionsRow}>
              <ActionTile
                icon="call-outline"
                label="Customer"
                tint={C.blue}
                onPress={() => call(customerPhone)}
                disabled={!customerPhone}
              />

              <ActionTile
                icon="restaurant-outline"
                label="Vendor"
                tint={C.greenDark}
                onPress={() => call(vendorPhone)}
                disabled={!vendorPhone}
              />

              <ActionTile
                icon="navigate-outline"
                label="Maps"
                tint="#0F9D8A"
                onPress={openMap}
              />
            </View>

            {!customerPhone && !vendorPhone && (
              <Text style={styles.helperText}>
                Contact numbers have not been added yet.
              </Text>
            )}
          </View>

          {/* DELIVERY HISTORY */}
          <View style={styles.historySection}>
            <SectionTitle
              title="Delivery history"
              subtitle="All scheduled deliveries, oldest first"
              right={
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{deliveries.length}</Text>
                </View>
              }
            />

            {deliveries.length ? (
              <FlatList
                scrollEnabled={false}
                data={deliveries}
                keyExtractor={(item, index) =>
                  String(item?.id ?? item?.delivery_date ?? index)
                }
                ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
                renderItem={({ item, index }) => {
                  const rawStatus = deliveryOverrides[item.id] ?? item.status;

                  const normalizedStatus = normalizeStatus(rawStatus);

                  const itemStatus = STATUS[normalizedStatus];

                  const isSelected = item?.id === selectedDelivery?.id;

                  return (
                    <Pressable
                      onPress={() => {
                        if (isSelected) return;

                        Alert.alert(
                          "Delivery details",
                          `${formatIndianDate(
                            item?.delivery_date,
                          )}\n\nStatus: ${itemStatus.label}\nDelivery ID: ${
                            item?.id ?? "—"
                          }\n\nThe main status panel shows the next applicable delivery.`,
                        );
                      }}
                      style={[
                        styles.historyCard,
                        isSelected && styles.historyCardSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.historyDayIcon,
                          { backgroundColor: itemStatus.bg },
                        ]}
                      >
                        <Ionicons
                          name={itemStatus.icon}
                          size={19}
                          color={itemStatus.color}
                        />
                      </View>

                      <View style={{ flex: 1 }}>
                        <View style={styles.historyTitleRow}>
                          <Text style={styles.historyDay}>Day {index + 1}</Text>

                          {isSelected && (
                            <View style={styles.selectedBadge}>
                              <Text style={styles.selectedBadgeText}>
                                SELECTED
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text style={styles.historyDate}>
                          {formatIndianDate(item?.delivery_date)}
                        </Text>

                        {!!item?.delivery_time && (
                          <Text style={styles.historyTime}>
                            {formatIndianTime(item.delivery_time)}
                          </Text>
                        )}

                        <Text style={styles.deliveryIdText}>
                          ID: {item?.id ?? "—"}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.historyStatus,
                          { backgroundColor: itemStatus.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.historyStatusText,
                            { color: itemStatus.color },
                          ]}
                        >
                          {itemStatus.label}
                        </Text>
                      </View>
                    </Pressable>
                  );
                }}
              />
            ) : (
              <View style={styles.emptyHistory}>
                <Ionicons
                  name="calendar-clear-outline"
                  size={26}
                  color={C.muted}
                />

                <Text style={styles.emptyHistoryTitle}>
                  No delivery history yet
                </Text>

                <Text style={styles.emptyHistoryText}>
                  Delivery dates will appear here when available.
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.footerNote}>
            Delivery dates are displayed in local time. Pickup and delivery
            status changes must be confirmed by the backend.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  heroCard: {
    borderRadius: 25,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E5EFE8",
    shadowColor: C.shadow,
    shadowOpacity: 0.055,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  eyebrow: {
    color: C.sub,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
    marginBottom: 4,
  },

  customerName: {
    color: C.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  orderId: {
    marginTop: 4,
    color: C.sub,
    fontSize: 12,
    fontWeight: "500",
  },

  subscriptionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.greenSoft,
  },

  subscriptionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
  },

  subscriptionText: {
    color: C.greenDark,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  heroDivider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 15,
  },

  mealRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  mealIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  detailLabel: {
    color: C.sub,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  mealText: {
    marginTop: 4,
    color: C.text,
    fontSize: 16,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  mealSubtext: {
    marginTop: 3,
    color: C.sub,
    fontSize: 11,
  },

  paymentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: C.greenSoft,
  },

  paymentBadgeText: {
    color: C.greenDark,
    fontSize: 10,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  heroMetrics: {
    flexDirection: "row",
    marginTop: 17,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },

  metric: {
    flex: 1,
  },

  metricDivider: {
    width: 1,
    backgroundColor: C.line,
    marginHorizontal: 15,
  },

  metricLabel: {
    color: C.sub,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.65,
  },

  metricValue: {
    marginTop: 6,
    color: C.text,
    fontSize: 16,
    fontWeight: "900",
  },

  metricHint: {
    color: C.sub,
    fontSize: 10,
    marginTop: 3,
  },

  sectionCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: "#EEF0F3",
    shadowColor: C.shadow,
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: C.sub,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  progressCountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: C.greenSoft,
  },

  progressCountBadgeText: {
    color: C.greenDark,
    fontSize: 12,
    fontWeight: "900",
  },

  progressNumbers: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  progressBigNumber: {
    color: C.greenDark,
    fontSize: 25,
    fontWeight: "900",
  },

  progressSmallNumber: {
    color: C.sub,
    fontSize: 15,
    fontWeight: "600",
  },

  progressCaption: {
    color: C.sub,
    fontSize: 11,
    marginTop: 3,
  },

  pendingSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: C.amberSoft,
  },

  pendingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.amber,
  },

  pendingSummaryText: {
    color: C.amber,
    fontSize: 10,
    fontWeight: "800",
  },

  progressTrack: {
    height: 7,
    borderRadius: 10,
    backgroundColor: "#E8EDE9",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
    backgroundColor: C.green,
  },

  subscriptionDates: {
    flexDirection: "row",
    gap: 14,
    marginTop: 18,
  },

  subscriptionDateItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },

  subscriptionDateLabel: {
    color: C.sub,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  subscriptionDateValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },

  addressIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  addressLabel: {
    color: C.sub,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.45,
    marginBottom: 5,
  },

  addressText: {
    color: C.text,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 19,
  },

  addressLine: {
    marginLeft: 18,
    width: 1,
    height: 19,
    backgroundColor: C.line,
    marginVertical: 7,
  },

  mapButton: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#D8EBDD",
    backgroundColor: "#F7FBF8",
    borderRadius: 13,
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  mapButtonText: {
    color: C.greenDark,
    fontSize: 12,
    fontWeight: "800",
  },

  statusMini: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusMiniText: {
    fontSize: 10,
    fontWeight: "800",
  },

  selectedDateCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    backgroundColor: "#F7FBF8",
    borderWidth: 1,
    borderColor: "#E1F0E5",
    borderRadius: 15,
    marginBottom: 20,
  },

  selectedDateIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedDateLabel: {
    color: C.sub,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  selectedDateValue: {
    color: C.text,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 4,
  },

  selectedDateSubtext: {
    color: C.sub,
    fontSize: 10,
    marginTop: 4,
  },

  todayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: C.greenSoft,
  },

  todayBadgeText: {
    color: C.greenDark,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  stepper: {
    flexDirection: "row",
    marginBottom: 8,
  },

  stepItem: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },

  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  stepDone: {
    backgroundColor: C.green,
  },

  stepIdle: {
    backgroundColor: "#F0F2F5",
    borderWidth: 1,
    borderColor: "#E4E7EC",
  },

  stepLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
  },

  stepLabelDone: {
    color: C.greenDark,
  },

  stepConnector: {
    position: "absolute",
    top: 16,
    left: "62%",
    right: "-38%",
    height: 2,
    backgroundColor: C.line,
  },

  primaryButton: {
    marginTop: 18,
    minHeight: 52,
    borderRadius: 15,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.greenDark,
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  primaryButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
  },

  completedBanner: {
    marginTop: 17,
    padding: 13,
    borderRadius: 13,
    backgroundColor: C.greenSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  completedTitle: {
    color: C.greenDark,
    fontSize: 13,
    fontWeight: "800",
  },

  completedText: {
    color: C.greenDark,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },

  scheduledNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    padding: 12,
    borderRadius: 13,
    backgroundColor: C.blueSoft,
    marginTop: 16,
  },

  scheduledNoticeTitle: {
    color: C.text,
    fontSize: 12,
    fontWeight: "800",
  },

  scheduledNoticeText: {
    color: C.sub,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },

  actionTile: {
    flex: 1,
    minHeight: 88,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    gap: 8,
  },

  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  actionText: {
    color: C.text,
    fontSize: 11,
    fontWeight: "800",
  },

  helperText: {
    color: C.sub,
    fontSize: 11,
    marginTop: 10,
  },

  historySection: {
    marginTop: 23,
  },

  countBadge: {
    minWidth: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },

  countBadgeText: {
    color: C.greenDark,
    fontSize: 12,
    fontWeight: "900",
  },

  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EEF0F3",
  },

  historyCardSelected: {
    borderColor: "#B7DFC4",
    backgroundColor: "#FAFDFB",
  },

  historyDayIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  historyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },

  historyDay: {
    color: C.text,
    fontSize: 12,
    fontWeight: "800",
  },

  selectedBadge: {
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: C.greenSoft,
  },

  selectedBadgeText: {
    color: C.greenDark,
    fontSize: 8,
    fontWeight: "900",
  },

  historyDate: {
    color: C.sub,
    fontSize: 11,
    marginTop: 4,
  },

  historyTime: {
    color: C.sub,
    fontSize: 10,
    marginTop: 3,
  },

  deliveryIdText: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
  },

  historyStatus: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 7,
    maxWidth: 115,
  },

  historyStatusText: {
    fontSize: 9,
    fontWeight: "800",
    textAlign: "center",
  },

  emptyHistory: {
    alignItems: "center",
    padding: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.line,
  },

  emptyHistoryTitle: {
    color: C.text,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 10,
    textAlign: "center",
  },

  emptyHistoryText: {
    color: C.sub,
    fontSize: 12,
    textAlign: "center",
    marginTop: 5,
    lineHeight: 18,
  },

  footerNote: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 17,
    marginBottom: 8,
    paddingHorizontal: 12,
  },

  emptyWrap: {
    flex: 1,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
  },

  emptyText: {
    color: C.sub,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
  },
});
