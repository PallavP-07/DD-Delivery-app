import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography, Spacing } from "../../src/theme";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { router } from "expo-router";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
const { width } = Dimensions.get("window");
const isTablet = width >= 768;
const formatAmount = (value) => {
  if (!value) return "0";

  return Number(value).toLocaleString("en-IN");
};
const WalletScreen = () => {
  const { wallet, totalTips, fetchWallet } = useHistoryStore();

  useEffect(() => {
    fetchWallet(); // ✅ only once
  }, []);

  const handlePress = (type) => {
    console.log(type);
  };

  return (
    <GradientScreen>
      <CommonHeader title={"Wallet"} />

      <View style={styles.container}>
        {/* ===== EARNING CARD ===== */}
        <LinearGradient
          colors={["#49ab1f", "#d9ffcc"]}
          style={styles.earningCard}
        >
          <Text style={styles.label}>My Earning</Text>
          <Text style={styles.amount}>₹{formatAmount(wallet?.balance)}</Text>
          {/* Floating Withdraw Button */}
          <View style={styles.withdrawWrapper}>
            <PrimaryButton
              fullWidth
              title={"Withdraw"}
              onPress={() => handlePress("withdraw")}
            />
          </View>
        </LinearGradient>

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

          {/* DEPOSIT BUTTON */}
          <View style={styles.depositWrapper}>
            <PrimaryButton
              fullWidth
              title={"Deposit"}
              onPress={() => router.push("/(profile)/deposite-screen")}
            />
          </View>
        </View>
      </View>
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

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  /* ===== EARNING CARD ===== */
  earningCard: {
    borderRadius: 24,
    paddingTop: 20,
    paddingBottom: 50,
    paddingHorizontal: 20,
    alignItems: "center",
    overflow: "visible",
  },

  withdrawWrapper: {
    position: "absolute",
    bottom: -20,
    width: "90%",
  },

  label: {
    color: Colors.textLight,
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
  },

  amount: {
    fontSize: isTablet ? 42 : 34,
    color: "#fff",
    fontFamily: fontStyle.bold,
    marginVertical: 6,
  },

  /* ===== BODY ===== */
  body: {
    flex: 1,
    padding: 16,
    marginTop: 50,
  },

  row: {
    flexDirection: "row",
    gap: 12,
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
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,

    // nice floating feel
    backgroundColor: "transparent",
  },
});
