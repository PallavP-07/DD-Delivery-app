import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

/* ---------- HELPERS ---------- */

const formatOrder = (item) => {
  const address = item.delivery_address || {};

  const fullAddress = [
    address.room,
    address.building_complex_name,
    address.landmark,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const items =
    item.items?.map((i) => `${i.name} (${i.quantity})`).join(", ") ||
    "No items";

  const date = new Date(item.delivered_at);
  const now = new Date();

  const isToday = date.toDateString() === now.toDateString();

  const time = isToday
    ? `Today, ${date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });

  return {
    id: `${item.order_id}-${item.delivered_at}`,
    name: item.user?.name?.trim() || "Customer",
    address: fullAddress || "Address not available",
    time,
    items,
    amount: item.tip_amount || "0",
    orderId: item.order_id,
    isToday,
  };
};

/* ---------- SKELETON ---------- */

const SkeletonCard = () => (
  <View style={styles.card}>
    <View style={styles.skeletonLine} />
    <View style={[styles.skeletonLine, { width: "60%", marginTop: 6 }]} />
    <View style={[styles.skeletonLine, { width: "80%", marginTop: 10 }]} />
  </View>
);

const SkeletonList = () => (
  <View style={{ padding: 16 }}>
    {[1, 2, 3, 4].map((i) => (
      <SkeletonCard key={i} />
    ))}
  </View>
);

/* ---------- MAIN ---------- */

const CashCollectedScreen = () => {
  const { fetchTipOrderHistory, tipOrderHistory, loading, error } =
    useHistoryStore();

  useEffect(() => {
    fetchTipOrderHistory();
  }, []);

  /* 🔥 GROUPING */
  const groupedData = useMemo(() => {
    const today = [];
    const past = [];

    tipOrderHistory?.forEach((item) => {
      const formatted = formatOrder(item);
      if (formatted.isToday) {
        today.push(formatted);
      } else {
        past.push(formatted);
      }
    });

    return [
      ...(today.length ? [{ type: "header", title: "Today" }, ...today] : []),
      ...(past.length ? [{ type: "header", title: "Earlier" }, ...past] : []),
    ];
  }, [tipOrderHistory]);

  const renderItem = ({ item }) => {
    if (item.type === "header") {
      return <Text style={styles.sectionHeader}>{item.title}</Text>;
    }

    return <OrderCard item={item} />;
  };

  return (
    <GradientScreen>
      <CommonHeader
        title={"Customer Tips"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      {loading ? (
        <SkeletonList />
      ) : (
        <FlatList
          data={groupedData}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.list,
            groupedData.length === 0 && { flex: 1 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => {
            if (error) {
              return (
                <EmptyState
                  title="Something went wrong"
                  sub="Unable to load tips"
                  onRetry={fetchTipOrderHistory}
                />
              );
            }

            return <EmptyState onRetry={fetchTipOrderHistory} />;
          }}
        />
      )}
    </GradientScreen>
  );
};

export default CashCollectedScreen;

/* ---------- CARD ---------- */

const OrderCard = ({ item }) => (
  <TouchableOpacity style={styles.card} activeOpacity={0.8}>
    <View style={styles.rowBetween}>
      <Text style={styles.addressTitle}>Delivery Address</Text>
      <Text style={styles.time}>{item.time}</Text>
    </View>

    <Text style={styles.address}>{item.address}</Text>

    <View style={styles.divider} />

    <View style={styles.rowBetween}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.items}>{item.items}</Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <Text style={styles.orderId}>Order #{item.orderId}</Text>
        <Text style={styles.amount}>₹{item.amount}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

/* ---------- EMPTY ---------- */

const EmptyState = ({
  onRetry,
  title = "No Tips Yet",
  sub = "You haven't received any tips yet.",
}) => (
  <View style={styles.center}>
    <Ionicons name="wallet-outline" size={50} color="#9CA3AF" />
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySub}>{sub}</Text>

    <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
      <Text style={{ color: "#fff" }}>Refresh</Text>
    </TouchableOpacity>
  </View>
);

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 30,
  },

  sectionHeader: {
    fontSize: fs(14),
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 10,
    color: "#6B7280",
  },

  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 0.8,
    borderColor: Colors.gray200,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  addressTitle: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    includeFontPadding: false,
  },

  time: {
    fontSize: Typography.tiny,
    color: Colors.darkGreen,
    includeFontPadding: false,
  },

  address: {
    marginTop: 4,
    fontSize: Typography.tiny,
    color: Colors.gray500,
    includeFontPadding: false,
  },

  divider: {
    height: 1,
    marginVertical: 10,
    borderWidth: 0.8,
    borderColor: Colors.gray200,
    borderStyle: "dashed",
  },

  name: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,

    lineHeight: 18,
  },

  items: {
    fontSize: Typography.tiny,
    color: Colors.gray500,
    marginTop: 4,
    includeFontPadding: false,
  },

  orderId: {
    fontSize: Typography.small,
    color: Colors.gray700,
    fontFamily: fontStyle.medium,
    includeFontPadding: false,
  },

  amount: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.primary,
    includeFontPadding: false,
  },

  skeletonLine: {
    height: 12,
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: fs(16),
    fontWeight: "600",
    marginTop: 10,
  },

  emptySub: {
    fontSize: fs(12),
    color: "#6B7280",
    marginTop: 4,
  },

  retryBtn: {
    marginTop: 12,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
