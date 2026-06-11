import React, { useMemo } from "react";

import { View, Text, StyleSheet, FlatList } from "react-native";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import GradientScreen from "../../src/components/layout/ScreenLayout";

import CommonHeader from "../../src/components/common/stackHeader";

import { Colors, fontStyle } from "../../src/theme";

import { router } from "expo-router";

/* ---------------- DUMMY DATA ---------------- */

const earningsData = [
  {
    id: "1",
    orderId: "#ORD10245",
    customer: "Rahul Sharma",
    earning: 85,
    distance: "3.2 km",
    deliveredAt: "13 May 2026 • 10:30 AM",
    area: "Kharghar",
  },

  {
    id: "2",
    orderId: "#ORD10246",
    customer: "Aman Verma",
    earning: 120,
    distance: "5.8 km",
    deliveredAt: "13 May 2026 • 11:15 AM",
    area: "Panvel",
  },

  {
    id: "3",
    orderId: "#ORD10247",
    customer: "Priya Singh",
    earning: 95,
    distance: "4.1 km",
    deliveredAt: "13 May 2026 • 12:05 PM",
    area: "Kamothe",
  },

  {
    id: "4",
    orderId: "#ORD10248",
    customer: "Vikas Patel",
    earning: 140,
    distance: "6.4 km",
    deliveredAt: "13 May 2026 • 01:20 PM",
    area: "Taloja",
  },

  {
    id: "5",
    orderId: "#ORD10249",
    customer: "Neha Gupta",
    earning: 110,
    distance: "2.7 km",
    deliveredAt: "13 May 2026 • 02:05 PM",
    area: "Belapur",
  },
];

const EarningsScreen = () => {
  /* ---------------- TOTAL ---------------- */

  const totalEarnings = useMemo(() => {
    return earningsData.reduce((sum, item) => sum + item.earning, 0);
  }, []);

  /* ---------------- ITEM ---------------- */

  const renderItem = ({ item, index }) => {
    return (
      <View style={styles.card}>
        {/* TOP */}

        <View style={styles.topSection}>
          {/* LEFT */}

          <View style={styles.leftContent}>
            <View style={styles.orderRow}>
              <Text style={styles.orderId}>{item.orderId}</Text>

              <View style={styles.completedBadge}>
                <View style={styles.greenDot} />

                <Text style={styles.completedText}>Delivered</Text>
              </View>
            </View>

            <Text style={styles.customer} numberOfLines={1}>
              {item.customer}
            </Text>
          </View>

          {/* RIGHT */}

          <View style={styles.amountBox}>
            <Text style={styles.amount}>₹{item.earning}</Text>

            <Text style={styles.amountLabel}>Earned</Text>
          </View>
        </View>

        {/* DIVIDER */}

        <View style={styles.divider} />

        {/* INFO GRID */}

        <View style={styles.infoGrid}>
          {/* DATE */}

          <View style={styles.infoItem}>
            <View style={styles.iconCircle}>
              <Ionicons name="calendar-outline" size={15} color="#2563EB" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Delivery Time</Text>

              <Text style={styles.infoValue}>{item.deliveredAt}</Text>
            </View>
          </View>

          {/* LOCATION */}

          <View style={styles.infoItem}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: "#ECFDF5",
                },
              ]}
            >
              <Ionicons name="location-outline" size={15} color="#16A34A" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Delivery Area</Text>

              <Text style={styles.infoValue}>
                {item.area} • {item.distance}
              </Text>
            </View>
          </View>
        </View>

        {/* FOOTER */}
      </View>
    );
  };

  return (
    <GradientScreen>
      <CommonHeader title="Earnings" onBackPress={() => router.back()} />

      <FlatList
        data={earningsData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <>
            {/* SUMMARY */}

            <View style={styles.summaryCard}>
              <View>
                <Text style={styles.summaryLabel}>Total Earnings</Text>

                <Text style={styles.summaryAmount}>₹{totalEarnings}</Text>

                <Text style={styles.summarySub}>
                  From {earningsData.length} completed orders
                </Text>
              </View>

              <View style={styles.walletCircle}>
                <Ionicons name="wallet-outline" size={28} color="#16A34A" />
              </View>
            </View>

            {/* TITLE */}

            <Text style={styles.sectionTitle}>Order Wise Earnings</Text>
          </>
        }
      />
    </GradientScreen>
  );
};

export default EarningsScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },

  /* SUMMARY */

  summaryCard: {
    backgroundColor: "#fff",

    borderRadius: 28,

    padding: 20,

    marginBottom: 24,

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    borderWidth: 1,

    borderColor: "#F3F4F6",
  },

  summaryLabel: {
    color: "#6B7280",

    fontSize: 13,
  },

  summaryAmount: {
    color: Colors.textDark,

    fontSize: 38,

    marginTop: 6,

    fontFamily: fontStyle.bold,
  },

  summarySub: {
    marginTop: 6,

    color: "#9CA3AF",

    fontSize: 12,
  },

  walletCircle: {
    width: 60,
    height: 60,

    borderRadius: 40,

    backgroundColor: "#ECFDF5",

    alignItems: "center",

    justifyContent: "center",
  },

  /* TITLE */

  sectionTitle: {
    fontSize: 18,

    marginBottom: 14,

    color: Colors.textDark,

    fontFamily: fontStyle.semiBold,
  },

  /* CARD */

  card: {
    backgroundColor: "#fff",

    borderRadius: 26,

    padding: 18,

    marginBottom: 16,

    borderWidth: 1,

    borderColor: "#F3F4F6",
  },

  topSection: {
    flexDirection: "row",

    justifyContent: "space-between",
  },

  leftContent: {
    flex: 1,
    marginRight: 12,
  },

  orderRow: {
    flexDirection: "row",

    alignItems: "center",

    marginBottom: 6,
  },

  orderId: {
    fontSize: 16,

    color: Colors.textDark,

    fontFamily: fontStyle.bold,
  },

  completedBadge: {
    flexDirection: "row",

    alignItems: "center",

    backgroundColor: "#ECFDF5",

    paddingHorizontal: 10,

    paddingVertical: 5,

    borderRadius: 20,

    marginLeft: 10,
  },

  greenDot: {
    width: 7,
    height: 7,

    borderRadius: 10,

    backgroundColor: "#16A34A",

    marginRight: 6,
  },

  completedText: {
    color: "#15803D",

    fontSize: 11,

    fontFamily: fontStyle.semiBold,
  },

  customer: {
    color: "#6B7280",

    fontSize: 14,
  },

  amountBox: {
    backgroundColor: "#16A34A",

    paddingHorizontal: 16,

    paddingVertical: 10,

    borderRadius: 18,

    alignItems: "center",

    justifyContent: "center",

    minWidth: 90,
  },

  amount: {
    color: "#fff",

    fontSize: 20,

    fontFamily: fontStyle.bold,
  },

  amountLabel: {
    color: "#DCFCE7",

    fontSize: 11,

    marginTop: 2,
  },

  divider: {
    height: 1,

    backgroundColor: "#F3F4F6",

    marginVertical: 16,
  },

  /* INFO */

  infoGrid: {
    gap: 12,
  },

  infoItem: {
    flexDirection: "row",

    alignItems: "center",
  },

  iconCircle: {
    width: 36,
    height: 36,

    borderRadius: 20,

    backgroundColor: "#EFF6FF",

    alignItems: "center",

    justifyContent: "center",

    marginRight: 12,
  },

  infoLabel: {
    color: "#9CA3AF",

    fontSize: 11,

    marginBottom: 2,
  },

  infoValue: {
    color: Colors.textDark,

    fontSize: 13,

    fontFamily: fontStyle.medium,
  },

  /* FOOTER */

  footer: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    marginTop: 18,
  },

  footerLeft: {
    flexDirection: "row",

    alignItems: "center",
  },

  footerText: {
    marginLeft: 6,

    color: "#6B7280",

    fontSize: 12,
  },

  indexText: {
    color: "#D1D5DB",

    fontSize: 12,

    fontFamily: fontStyle.semiBold,
  },
});
