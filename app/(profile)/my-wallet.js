import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography, Spacing } from "../../src/theme";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { router } from "expo-router";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import { Ionicons } from "@expo/vector-icons";
import { fs } from "../../src/utils/scale";
const { width } = Dimensions.get("window");
const isTablet = width >= 768;
const formatAmount = (value) => {
  if (value === null || value === undefined) return "0";
  return Number(value).toLocaleString("en-IN");
};
const WalletScreen = () => {
  const { wallet, totalTips, fetchWallet, loading } = useHistoryStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);

    await fetchWallet(true);

    setRefreshing(false);
  };

  useEffect(() => {
    fetchWallet(true);
  }, []);

  const handlePress = (type) => {
    console.log(type);
  };

  if (loading) {
    return (
      <GradientScreen>
        <CommonHeader title="Wallet" />
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Loading wallet...</Text>
        </View>
      </GradientScreen>
    );
  }
  return (
    <GradientScreen>
      <CommonHeader
        title={"Wallet"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
          />
        }
      >
        {/* ===== EARNING CARD ===== */}
        <View style={styles.earningWrapper}>
          <LinearGradient
            colors={["#10ce53", "#1fdb51", "#8ef099"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.earningCard}
          >
            <View style={styles.blob1} />
            <View style={styles.blob2} />
            <View style={styles.blob3} />
            <Text style={styles.label}>My Earning</Text>
            <Text style={styles.amount}>₹{formatAmount(wallet?.balance)}</Text>
            {/* Floating Withdraw Button */}
          </LinearGradient>
          <View style={styles.withdrawWrapper}>
            <PrimaryButton
              fullWidth
              title={"Withdraw"}
              onPress={() =>
                router.push({
                  pathname: "/(profile)/withdraw-money",
                  params: {
                    amount: wallet?.balance || 0,
                  },
                })
              }
            />
          </View>
        </View>

        {/* ===== BODY ===== */}
        <View style={styles.body}>
          {/* ROW */}
          <View style={styles.row}>
            <InfoCard
              title="Accessory loan"
              value={`₹${formatAmount(wallet?.loan)}`}
              onPress={() => handlePress("loan")}
            />
            <InfoCard
              title="Cash order"
              value={`₹${formatAmount(wallet?.cash_order)}`}
              onPress={() => router.push("/(profile)/cash-orders")}
            />
          </View>

          {/* FULL CARD */}
          <InfoCard
            title="Customer tip"
            value={`₹${formatAmount(totalTips)}`}
            full
            onPress={() => router.push("/(profile)/order-tips")}
          />

          <CashLimitBar current={wallet?.cash_order || 0} max={2000} />
          {/* DEPOSIT BUTTON */}
          <View style={styles.depositWrapper}>
            <PrimaryButton
              fullWidth
              title={"Deposit"}
              onPress={() =>
                router.push({
                  pathname: "/(profile)/deposite-screen",
                  params: {
                    amount: wallet?.cash_order || 0,
                  },
                })
              }
            />
          </View>
        </View>
      </ScrollView>
    </GradientScreen>
  );
};

export default WalletScreen;

/* ================= COMPONENT ================= */

const InfoCard = ({ title, value, full, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.card, full && styles.fullCard]}
      onPress={onPress}
    >
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </TouchableOpacity>
  );
};

const CashLimitBar = ({ current = 0, max = 2000 }) => {
  const percentage = Math.min((current / max) * 100, 100);

  const isNearLimit = current > max * 0.8;
  const isFull = current >= max;

  return (
    <View style={styles.progressContainer}>
      <Text style={styles.progressTitle}>Cash Collection Limit</Text>

      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${percentage}%`,
              backgroundColor: isFull
                ? "#DC2626"
                : isNearLimit
                  ? "#F59E0B"
                  : Colors.primary,
            },
          ]}
        />
      </View>

      <Text style={styles.progressValue}>
        ₹{current} / ₹{max}
      </Text>

      <Text
        style={[
          styles.progressMsg,
          isFull && { color: "#DC2626", fontFamily: fontStyle.semiBold },
        ]}
      >
        {isFull
          ? "Limit reached. Please deposit to receive new orders."
          : "You can collect up to ₹2000 in cash. Deposit to continue accepting orders."}
      </Text>
    </View>
  );
};

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  /* ===== EARNING CARD ===== */
  earningCard: {
    borderRadius: 24,
    paddingTop: 24,
    paddingBottom: 46,
    paddingHorizontal: 22,
    alignItems: "center",
    overflow: "hidden",

    shadowColor: "#0B8F3A",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 8,
  },
  earningWrapper: {
    position: "relative",
  },
  withdrawWrapper: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: -24, // Half outside the card
    zIndex: 10,
    elevation: 10,
  },

  blob1: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.12)",
    top: -120,
    right: -90,
  },

  blob2: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -70,
    left: -60,
  },

  blob3: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.10)",
    top: 30,
    left: 30,
  },
  label: {
    color: Colors.textLight,
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
  },

  amount: {
    fontSize: isTablet ? fs(42) : fs(34),
    color: "#fff",
    fontFamily: fontStyle.bold,
    marginVertical: 6,
  },

  /* ===== BODY ===== */
  body: {
    marginTop: 40,
  },

  row: {
    flexDirection: "row",
    gap: 8,
  },

  /* ===== CARDS ===== */
  card: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#9cdb99",

    alignItems: "center",
    justifyContent: "center",

    minHeight: 90, // 👈 FIX HEIGHT
  },

  fullCard: {
    marginTop: 16,
    flex: 0,
  },

  cardTitle: {
    color: Colors.textDark,
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    textAlign: "center",
  },

  cardValue: {
    color: Colors.textDark,
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  depositWrapper: {
    marginTop: 24,
    marginBottom: 40,
  },
  progressContainer: {
    marginTop: 20,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  progressTitle: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 8,
  },

  progressBarBg: {
    height: 10,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressBarFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 10,
  },

  progressValue: {
    marginTop: 6,
    fontSize: fs(13),
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  progressMsg: {
    marginTop: 6,
    fontSize: fs(12),
    color: Colors.gray600,
  },
});
