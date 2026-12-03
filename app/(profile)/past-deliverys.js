import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle } from "../../src/theme";
import { UnderLinedTabBar } from "../../src/components/ui/UnderLinedTabBar";
import { FilterDropdown } from "../../src/components/ui/FilterDropDown";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import { fs } from "../../src/utils/scale";

/* ---------------- CONSTANTS ---------------- */

const TABS = [
  { key: "breakfast", title: "Breakfast" },
  { key: "lunch", title: "Lunch" },
  { key: "snacks", title: "Snacks" },
  { key: "dinner", title: "Dinner" },
];

const TIMELINE_OPTIONS = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnightly", value: "fortnightly" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "6 Months", value: "6months" },
  { label: "Yearly", value: "yearly" },
];

const DEFAULT_TIMELINE = "weekly";

/* ---------------- HELPERS ---------------- */

const safeText = (value, fallback = "") => {
  if (value === null || value === undefined) return fallback;

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return fallback;
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  try {
    const datePart = date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const timePart = date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    return `${datePart} · ${timePart}`;
  } catch {
    return "Date unavailable";
  }
};

const formatAmount = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return null;
  }

  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getMealType = (dateValue) => {
  if (!dateValue) return null;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return null;

  const hour = date.getHours();

  if (hour < 11) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snacks";

  return "dinner";
};

const getAddress = (address) => {
  if (!address || typeof address !== "object") {
    return "Delivery address unavailable";
  }

  const parts = [
    address.room ? `Room ${safeText(address.room)}` : null,
    safeText(address.building_complex_name),
    safeText(address.landmark),
    safeText(address.city),
    safeText(address.pincode || address.pin_code),
  ].filter(Boolean);

  const uniqueParts = [...new Set(parts)];

  return uniqueParts.length
    ? uniqueParts.join(", ")
    : "Delivery address unavailable";
};

const getOrderItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return "Item details unavailable";
  }

  const names = items
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      if (!item || typeof item !== "object") {
        return "";
      }

      const name = safeText(item.name || item.item_name, "");

      if (!name) return "";

      const quantity = Number(item.quantity);

      return Number.isFinite(quantity) && quantity > 0
        ? `${name} × ${quantity}`
        : name;
    })
    .filter(Boolean);

  return names.length ? names.join(", ") : "Item details unavailable";
};

const mapOrder = (item, index) => {
  const orderId = item?.order_id ?? item?.id ?? null;
  const deliveredAt = item?.delivered_at ?? null;

  // Prefer the meal type returned by the backend.
  const rawMealType = safeText(
    item?.meal_type || item?.mealType || item?.delivery_type,
    "",
  )
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");

  const mealAliases = {
    breakfast: "breakfast",
    lunch: "lunch",
    snacks: "snacks",
    snack: "snacks",
    dinner: "dinner",
  };

  const mealType = mealAliases[rawMealType] || getMealType(deliveredAt);

  return {
    id: orderId != null ? String(orderId) : `order-${index}`,
    orderId: orderId != null ? String(orderId) : "Unavailable",
    name: safeText(
      item?.user?.name || item?.customer_name,
      "Customer name unavailable",
    ),
    address: getAddress(item?.delivery_address),
    time: formatDate(deliveredAt),
    items: getOrderItems(item?.items),
    amount: formatAmount(item?.amount),
    type: mealType,
  };
};

/* ---------------- MAIN SCREEN ---------------- */

const DeliveryHistoryScreen = () => {
  const [activeTab, setActiveTab] = useState("breakfast");
  const [timeline, setTimeline] = useState(DEFAULT_TIMELINE);
  const [refreshing, setRefreshing] = useState(false);

  const requestId = useRef(0);
  const mounted = useRef(true);

  const {
    orderHistory,
    fetchOrderHistory,
    loading,
    error: storeError,
  } = useHistoryStore();

  /*
   * Every request sends BOTH filters.
   *
   * Example:
   * {
   *   timeline: "yearly",
   *   meal_type: "lunch"
   * }
   */
  const loadHistory = useCallback(
    async ({ refresh = false, nextTimeline, nextMealType } = {}) => {
      const currentRequest = ++requestId.current;

      const requestedTimeline = nextTimeline || timeline;
      const requestedMealType = nextMealType || activeTab;

      if (refresh) {
        setRefreshing(true);
      }

      try {
        await fetchOrderHistory({
          timeline: requestedTimeline,
          meal_type: requestedMealType,
        });
      } catch (err) {
        console.error("Failed to fetch delivery history:", err);
      } finally {
        if (mounted.current && currentRequest === requestId.current) {
          setRefreshing(false);
        }
      }
    },
    [fetchOrderHistory, timeline, activeTab],
  );

  /*
   * Fetch when either selected filter changes.
   * Filter handlers only update state, preventing duplicate requests.
   */
  useEffect(() => {
    mounted.current = true;

    loadHistory({
      nextTimeline: timeline,
      nextMealType: activeTab,
    });

    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [timeline, activeTab, fetchOrderHistory]);

  // Normalize API records before rendering.
  const mappedData = useMemo(() => {
    if (!Array.isArray(orderHistory)) return [];

    return orderHistory.map(mapOrder);
  }, [orderHistory]);

  /*
   * The backend should filter using meal_type.
   * This additional client-side filter keeps the selected tab consistent.
   */
  const filteredData = useMemo(
    () => mappedData.filter((item) => item.type === activeTab),
    [mappedData, activeTab],
  );

  const handleTimelineChange = (option) => {
    const nextTimeline = option?.value;

    if (!nextTimeline || nextTimeline === timeline) return;

    setTimeline(nextTimeline);
  };

  const handleMealChange = (meal) => {
    if (!meal || meal === activeTab) return;

    setActiveTab(meal);
  };

  const handleRefresh = () => {
    loadHistory({
      refresh: true,
      nextTimeline: timeline,
      nextMealType: activeTab,
    });
  };

  const initialLoading = Boolean(loading) && filteredData.length === 0;

  const hasError = Boolean(storeError) && filteredData.length === 0 && !loading;

  const activeTabTitle =
    TABS.find((tab) => tab.key === activeTab)?.title || "Deliveries";

  const renderItem = ({ item }) => <OrderCard item={item} />;

  return (
    <GradientScreen>
      <CommonHeader
        title="Delivery History"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      {/* FILTER BAR */}
      <View style={styles.filterContainer}>
        <View style={styles.filterHeading}>
          <View style={styles.filterIconBox}>
            <Ionicons
              name="calendar-outline"
              size={17}
              color={Colors.darkGreen}
            />
          </View>

          <View style={styles.filterHeadingText}>
            <Text style={styles.filterTitle}>Order history</Text>
            <Text style={styles.filterSubtitle}>
              Choose a period to view deliveries
            </Text>
          </View>
        </View>

        <View style={styles.dropdownContainer}>
          <FilterDropdown
            options={TIMELINE_OPTIONS}
            onSelect={handleTimelineChange}
          />
        </View>
      </View>

      {/* MEAL TABS */}
      <View style={styles.tabsContainer}>
        <UnderLinedTabBar
          tabs={TABS}
          activeKey={activeTab}
          onTabChange={handleMealChange}
        />
      </View>

      {/* LIST HEADING */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>{activeTabTitle} deliveries</Text>

        {!initialLoading && !hasError ? (
          <Text style={styles.resultsCount}>
            {filteredData.length}{" "}
            {filteredData.length === 1 ? "order" : "orders"}
          </Text>
        ) : null}
      </View>

      {/* ORDER LIST */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          filteredData.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          initialLoading ? (
            <StateView
              loading
              title="Loading deliveries"
              message="Fetching your delivery history..."
            />
          ) : hasError ? (
            <StateView
              title="Couldn't load history"
              message="Please check your connection and try again."
              actionLabel="Try again"
              onAction={handleRefresh}
            />
          ) : (
            <StateView
              title="No deliveries found"
              message={`There are no ${activeTab} deliveries for this period.`}
              actionLabel="Refresh"
              onAction={handleRefresh}
            />
          )
        }
      />
    </GradientScreen>
  );
};

export default DeliveryHistoryScreen;

/* ---------------- ORDER CARD ---------------- */

const OrderCard = ({ item }) => {
  return (
    <View style={styles.card}>
      {/* TOP ROW */}
      <View style={styles.cardTop}>
        <View style={styles.deliveryLabel}>
          <View style={styles.locationIconBox}>
            <Ionicons
              name="location-outline"
              size={17}
              color={Colors.darkGreen}
            />
          </View>

          <View style={styles.deliveryLabelText}>
            <Text style={styles.deliveryTitle}>Delivery location</Text>
            <Text style={styles.deliverySubtitle}>{item.time}</Text>
          </View>
        </View>

        <View style={styles.deliveredBadge}>
          <View style={styles.deliveredDot} />
          <Text style={styles.deliveredText}>Delivered</Text>
        </View>
      </View>

      {/* ADDRESS */}
      <Text style={styles.address} selectable>
        {item.address}
      </Text>

      <View style={styles.divider} />

      {/* CUSTOMER + ORDER */}
      <View style={styles.cardBottom}>
        <View style={styles.customerSection}>
          <Text style={styles.fieldLabel}>CUSTOMER</Text>

          <Text style={styles.customerName} numberOfLines={2}>
            {item.name}
          </Text>

          <Text style={styles.items} numberOfLines={3}>
            {item.items}
          </Text>
        </View>

        <View style={styles.orderSection}>
          <Text style={styles.fieldLabel}>ORDER ID</Text>

          <Text style={styles.orderId} numberOfLines={1}>
            #{item.orderId}
          </Text>

          <Text style={styles.fieldLabelAmount}>AMOUNT</Text>

          <Text style={styles.amount}>
            {item.amount || "Amount unavailable"}
          </Text>
        </View>
      </View>
    </View>
  );
};

/* ---------------- EMPTY / ERROR STATES ---------------- */

const StateView = ({
  loading = false,
  title,
  message,
  actionLabel,
  onAction,
}) => (
  <View style={styles.stateContainer}>
    {loading ? (
      <ActivityIndicator size="large" color={Colors.primary} />
    ) : (
      <View style={styles.stateIcon}>
        <Ionicons name="receipt-outline" size={27} color={Colors.darkGreen} />
      </View>
    )}

    <Text style={styles.stateTitle}>{title}</Text>

    <Text style={styles.stateMessage}>{message}</Text>

    {actionLabel && onAction ? (
      <TouchableOpacity
        style={styles.retryButton}
        onPress={onAction}
        activeOpacity={0.8}
        accessibilityRole="button"
      >
        <Ionicons name="refresh-outline" size={15} color="#FFFFFF" />
        <Text style={styles.retryText}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  /* Filter */

  filterContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E7ECE8",
  },

  filterHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  filterIconBox: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#EAF5ED",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  filterHeadingText: {
    flex: 1,
  },

  filterTitle: {
    fontSize: fs(13),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  filterSubtitle: {
    fontSize: fs(11),
    color: "#7B8794",
    marginTop: 3,
  },

  dropdownContainer: {
    zIndex: 10,
  },

  /* Tabs */

  tabsContainer: {
    marginTop: 0,
  },

  /* Results heading */

  resultsHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  resultsTitle: {
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  resultsCount: {
    fontSize: fs(11),
    color: "#64748B",
  },

  /* List */

  list: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },

  /* Card */

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#E7ECE8",
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  deliveryLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  locationIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#EDF6EF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  deliveryLabelText: {
    flex: 1,
    minWidth: 0,
  },

  deliveryTitle: {
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  deliverySubtitle: {
    fontSize: fs(10),
    color: "#7B8794",
    marginTop: 3,
  },

  deliveredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#EAF7EF",
  },

  deliveredDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#15803D",
  },

  deliveredText: {
    fontSize: fs(10),
    fontFamily: fontStyle.semiBold,
    color: "#15803D",
  },

  address: {
    fontSize: fs(12),
    lineHeight: 19,
    color: "#56645A",
    marginTop: 11,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E6EBE7",
    marginVertical: 12,
  },

  cardBottom: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  customerSection: {
    flex: 1,
    minWidth: 0,
  },

  orderSection: {
    width: "43%",
    alignItems: "flex-end",
  },

  fieldLabel: {
    fontSize: fs(9),
    letterSpacing: 0.7,
    color: "#87928A",
    fontFamily: fontStyle.semiBold,
    marginBottom: 5,
  },

  customerName: {
    fontSize: fs(13),
    lineHeight: 18,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  items: {
    fontSize: fs(11),
    lineHeight: 16,
    color: "#7B8794",
    marginTop: 5,
  },

  orderId: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
    color: "#475569",
    textAlign: "right",
  },

  fieldLabelAmount: {
    fontSize: fs(9),
    letterSpacing: 0.7,
    color: "#87928A",
    fontFamily: fontStyle.semiBold,
    marginTop: 10,
    marginBottom: 4,
  },

  amount: {
    fontSize: fs(14),
    fontFamily: fontStyle.bold,
    color: Colors.primary,
    textAlign: "right",
  },

  /* Empty and error states */

  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingVertical: 35,
  },

  stateIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#EAF5ED",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  stateTitle: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    textAlign: "center",
    marginTop: 12,
  },

  stateMessage: {
    fontSize: fs(12),
    lineHeight: 19,
    color: "#7B8794",
    textAlign: "center",
    marginTop: 6,
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 16,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },
});
