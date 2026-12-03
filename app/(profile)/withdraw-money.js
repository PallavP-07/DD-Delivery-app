import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import CommonHeader from "../../src/components/common/stackHeader";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { Colors, fontStyle, Radius, Typography } from "../../src/theme";
import { useWalletStore } from "../../src/store/walletStore";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import Toast from "react-native-toast-message";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

const QUICK_AMOUNTS = [50, 100, 300, 500, 750, 1000];
const MIN_AMOUNT = 50;

export default function WithdrawMoney() {
  const { withdraw, loading } = useWalletStore();
  const { wallet, fetchWallet } = useHistoryStore();
  const [amount, setAmount] = useState("");

  /* ================= FETCH WALLET ================= */
  useEffect(() => {
    fetchWallet();
  }, []);

  const balance = Number(wallet?.balance || 0);
  const numericAmount = Number(amount || 0);

  /* ================= VALIDATION ================= */

  const isValid = numericAmount >= MIN_AMOUNT && numericAmount <= balance;

  const getError = () => {
    if (!amount) return "Enter amount";
    if (numericAmount < MIN_AMOUNT) return `Minimum ₹${MIN_AMOUNT}`;
    if (numericAmount > balance) return "Insufficient balance";
    return "";
  };

  /* ================= HANDLERS ================= */

  const handleQuickSelect = (value) => {
    if (value > balance) return;
    setAmount(String(value));
  };

  const handleWithdraw = async () => {
    Keyboard.dismiss();

    if (!isValid) return;

    try {
      await withdraw(numericAmount);

      // refresh wallet
      await fetchWallet(true);

      Toast.show({
        type: "success",
        text1: "Withdraw request sent",
      });
      // reset
      setAmount("");
    } catch (err) {
      console.log("Withdraw Error:", err);
      Toast.show({
        type: "error",
        text1: err?.message || "Withdraw failed",
      });
    }
  };

  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader
        title={"Withdraw Money"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <SafeAreaView style={styles.container}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            {/* 💰 BALANCE */}
            <Text style={styles.balanceText}>
              Available Balance: ₹{balance}
            </Text>

            {/* 💸 INPUT */}
            <View style={styles.amountBox}>
              <TextInput
                value={amount}
                onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ""))}
                keyboardType="numeric"
                placeholder="Enter amount"
                style={styles.input}
                maxLength={6}
              />
            </View>

            {/* ⚠️ ERROR */}
            {!!getError() && <Text style={styles.errorText}>{getError()}</Text>}

            {/* ⚡ QUICK BUTTONS */}
            <View style={styles.quickContainer}>
              {QUICK_AMOUNTS.map((item) => {
                const isDisabled = item > balance;

                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.quickBtn,
                      amount === String(item) && styles.activeQuick,
                      isDisabled && { opacity: 0.4 },
                    ]}
                    onPress={() => handleQuickSelect(item)}
                    disabled={isDisabled}
                  >
                    <Text
                      style={[
                        styles.quickText,
                        amount === String(item) && styles.activeQuickText,
                      ]}
                    >
                      ₹{item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 🚀 BUTTON */}
            <TouchableOpacity
              style={[
                styles.continueBtn,
                (!isValid || loading) && { opacity: 0.5 },
              ]}
              disabled={!isValid || loading}
              onPress={handleWithdraw}
            >
              <Text style={styles.continueText}>
                {loading ? "Processing..." : "Continue"}
              </Text>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </SafeAreaView>
    </GradientScreen>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  balanceText: {
    textAlign: "center",
    marginTop: 10,
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.darkGreen,
  },

  amountBox: {
    margin: 20,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#f6ffec",
  },

  input: {
    fontSize: fs(32),
    fontWeight: "700",
    color: "#1b7f2a",
    textAlign: "center",
  },

  errorText: {
    textAlign: "center",
    color: "#DC2626",
    fontSize: fs(12),
    marginTop: -10,
    marginBottom: 10,
  },

  quickContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
    marginHorizontal: 10,
    marginTop: 10,
  },

  quickBtn: {
    paddingVertical: 4,
    paddingHorizontal: 14,
    borderRadius: Radius.round,
    borderWidth: 1.4,
    borderColor: Colors.primary,
  },

  activeQuick: {
    backgroundColor: "#2e7d32",
  },

  quickText: {
    color: Colors.textDark,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  activeQuickText: {
    color: "#fff",
    fontWeight: "600",
  },

  continueBtn: {
    margin: 16,
    backgroundColor: "#5bbf3a",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 40,
  },

  continueText: {
    color: "#fff",
    fontSize: fs(16),
    fontWeight: "600",
  },
});
