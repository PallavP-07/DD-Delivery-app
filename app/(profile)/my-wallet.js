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
  if (value === null || value === undefined) return "0";
  return Number(value).toLocaleString("en-IN");
};
const WalletScreen = () => {
  const { wallet, totalTips, fetchWallet, loading } = useHistoryStore();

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
    bottom: 40,
    left: 20,
    right: 20,

    // nice floating feel
    backgroundColor: "transparent",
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
    fontSize: 13,
    color: Colors.textDark,
    fontFamily: fontStyle.medium,
  },

  progressMsg: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.gray600,
  },
});
