import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, Typography, fontStyle } from "../../src/theme";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { router, useLocalSearchParams } from "expo-router";
import { useWalletStore } from "../../src/store/walletStore";
import RazorpayCheckout from "react-native-razorpay";
import LottieView from "lottie-react-native";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import ConfirmModal from "../../src/components/ui/ConfirmModel";
import Toast from "react-native-toast-message";
import { fs } from "../../src/utils/scale";

const MIN_AMOUNT = 100;

const formatAmount = (v) => Number(v || 0).toLocaleString("en-IN");

const DEPOSIT_TYPES = [
  { key: "online", label: "Online", icon: "card-outline" },
  { key: "counter", label: "Counter", icon: "business-outline" },
];

const DepositScreen = () => {
  const { createDepositOrder, verifyDeposit, loading } = useWalletStore();
  const { fetchWallet } = useHistoryStore();
  const [amount, setAmount] = useState("");
  const [depositType, setDepositType] = useState("online");
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCounterModal, setShowCounterModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { amount: pendingAmount } = useLocalSearchParams();

  const pending = Number(pendingAmount || 0);
  const numericAmount = Number(amount || 0);

  /* ---------------- VALIDATION ---------------- */

  const isValid = useMemo(() => {
    if (!amount) return false;
    if (numericAmount < MIN_AMOUNT) return false;
    if (numericAmount > pending) return false;
    return true;
  }, [amount, numericAmount, pending]);

  const helperText = useMemo(() => {
    if (!amount) return `Minimum ₹${MIN_AMOUNT}`;
    if (numericAmount < MIN_AMOUNT) return `Minimum amount is ₹${MIN_AMOUNT}`;
    if (numericAmount > pending)
      return `Cannot exceed ₹${formatAmount(pending)}`;
    return "";
  }, [amount, numericAmount, pending]);

  /* ---------------- HANDLERS ---------------- */

  const handleChangeAmount = (val) => {
    const clean = val.replace(/\D/g, "").replace(/^0+/, "");
    setAmount(clean);
    setError("");
  };

  const handlePayFull = () => {
    setAmount(String(pending));
    setError("");
  };

  const handleDeposit = async () => {
    if (!isValid) {
      setError(helperText || "Enter valid amount");
      return;
    }

    try {
      const res = await createDepositOrder(numericAmount);
      const order = res?.data;

      if (!order?.razorpay_order_id) {
        throw new Error("Order creation failed");
      }

      const options = {
        description: "Wallet Deposit",
        currency: order.currency,
        key: order.key_id,
        amount: order.amount,
        order_id: order.razorpay_order_id,
        name: "Dear Dabba",
        theme: { color: "#16a34a" },
      };

      const payment = await RazorpayCheckout.open(options);

      await verifyDeposit({
        razorpay_order_id: payment.razorpay_order_id,
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
      });

      await fetchWallet(true);

      // 🎉 show success popup
      setShowSuccess(true);
      setAmount("");
      setError("");

      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 1800);
    } catch (err) {
      console.log("Deposit Error:", err);

      if (err?.code === 0) {
        Toast.show({
          type: "info",
          text1: "Payment cancelled",
        });
        return;
      }

      if (err?.description) {
        Toast.show({
          type: "error",
          text1: "Payment Failed",
          text2: `❌ ${err.description}`,
        });
        return;
      }

      if (err?.response?.data?.message) {
        alert(`❌ ${err.response.data.message}`);
        return;
      }

      alert("❌ Something went wrong");
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);

      await fetchWallet(true);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to refresh wallet",
      });
    } finally {
      setRefreshing(false);
    }
  };
  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title={"Deposit Money"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            padding: 20,
            paddingBottom: 40,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
        >
          {/* 💰 SUMMARY */}
          <View style={styles.balanceCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.balanceLabel}>Pending Cash</Text>
                <Text style={styles.balanceAmount}>
                  ₹{formatAmount(pending)}
                </Text>
              </View>

              <TouchableOpacity style={styles.fullBtn} onPress={handlePayFull}>
                <Text style={styles.fullBtnText}>Pay Full</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.infoText}>
              Deposit to continue receiving orders
            </Text>
          </View>

          {/* 🔁 DEPOSIT TYPE */}
          <View style={styles.typeContainer}>
            {DEPOSIT_TYPES.map((item) => {
              const active = depositType === item.key;
              const isDisabled = item.key === "counter";

              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.typeCard,
                    active && styles.typeCardActive,
                    isDisabled && { opacity: 0.5 },
                  ]}
                  onPress={() => {
                    if (isDisabled) {
                      setShowCounterModal(true);
                      return;
                    }
                    setDepositType(item.key);
                  }}
                >
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={active ? "#fff" : Colors.primary}
                  />
                  <Text style={[styles.typeText, active && { color: "#fff" }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ✏️ INPUT */}
          <View style={styles.inputBox}>
            <Text style={styles.label}>Enter Amount</Text>

            <View style={styles.inputWrapper}>
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                value={amount}
                onChangeText={handleChangeAmount}
                placeholder="Enter Amount"
                keyboardType="numeric"
                style={styles.input}
                maxLength={6}
              />
            </View>

            {!!(error || helperText) && (
              <Text style={[styles.helper, error && { color: "#DC2626" }]}>
                {error || helperText}
              </Text>
            )}
          </View>

          {/* 💡 INFO BOX */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={18} color="#0351fa" />
            <Text style={styles.infoTextBox}>
              Secure payments powered by Razorpay. Your wallet balance updates
              immediately after a successful payment.
            </Text>
          </View>

          {/* 🔘 BUTTON */}
          <View style={{ marginTop: "auto" }}>
            <PrimaryButton
              title={
                loading
                  ? "Processing Payment..."
                  : `Pay ₹${formatAmount(numericAmount)}`
              }
              fullWidth
              disabled={!isValid || loading}
              onPress={handleDeposit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 🎉 SUCCESS POPUP */}
      {showSuccess && (
        <View style={styles.successOverlay}>
          <View style={styles.successBox}>
            <LottieView
              source={require("../../assets/lotti-files/Confetti.json")}
              autoPlay
              loop={false}
              style={{ width: 300, height: 300 }}
            />
            <Text style={styles.successText}>Payment Successful 🎉</Text>
          </View>
        </View>
      )}
      <ConfirmModal
        visible={showCounterModal}
        title="Counter Deposit Coming Soon"
        description="This feature will be available shortly. Please use online payment for now."
        image={require("../../assets/png/coming-soon.png")} // change path
        confirmText="Got it!"
        onConfirm={() => setShowCounterModal(false)}
        onCancel={() => setShowCounterModal(false)}
      />
    </GradientScreen>
  );
};

export default DepositScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },

  balanceCard: {
    backgroundColor: "#ECFDF5",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  balanceLabel: {
    fontSize: Typography.small,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  balanceAmount: {
    fontSize: fs(28),
    fontFamily: fontStyle.bold,
    color: Colors.primary,
  },

  fullBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#DCFCE7",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#7fe8a4",
  },

  fullBtnText: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
    fontSize: fs(12),
  },

  infoText: {
    marginTop: 8,
    fontSize: fs(12),
    color: Colors.gray600,
  },

  typeContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  typeCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: "center",
    backgroundColor: "#fff",
  },

  typeCardActive: {
    backgroundColor: Colors.primary,
  },

  typeText: {
    marginTop: 6,
    fontSize: fs(13),
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  inputBox: { marginBottom: 20 },

  label: {
    fontSize: Typography.small,
    marginBottom: 6,
    color: Colors.textDark,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
  },

  rupee: { fontSize: fs(18), marginRight: 4 },

  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: fs(18),
    fontFamily: fontStyle.semiBold,
  },

  helper: {
    marginTop: 6,
    fontSize: fs(12),
    color: Colors.gray600,
  },

  infoBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#f4f8ff",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  infoTextBox: {
    flex: 1,
    fontSize: fs(12),
    color: "#1D4ED8",
  },

  successOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(237, 255, 230, 0.28)",
  },

  successBox: {
    alignItems: "center",
    width: "90%",
    justifyContent: "flex-end",
  },

  successText: {
    marginTop: 10,
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },
});
