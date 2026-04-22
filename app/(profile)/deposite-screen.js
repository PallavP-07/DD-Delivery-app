import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, Typography, fontStyle } from "../../src/theme";
import { PrimaryButton } from "../../src/components/common/primaryButton";

const MIN_AMOUNT = 100;

const formatAmount = (v) =>
  Number(v || 0).toLocaleString("en-IN");

const DEPOSIT_TYPES = [
  { key: "online", label: "Online", icon: "card-outline" },
  { key: "counter", label: "Counter", icon: "business-outline" },
];

const DepositScreen = () => {
  const pending = 1248; // 👉 replace with API later

  const [amount, setAmount] = useState("");
  const [depositType, setDepositType] = useState("online");
  const [error, setError] = useState("");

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
    if (numericAmount < MIN_AMOUNT)
      return `Minimum amount is ₹${MIN_AMOUNT}`;
    if (numericAmount > pending)
      return `Cannot exceed ₹${formatAmount(pending)}`;
    return "";
  }, [amount, numericAmount, pending]);

  /* ---------------- HANDLERS ---------------- */

  const handleChangeAmount = (val) => {
    const clean = val.replace(/[^0-9]/g, "");
    setAmount(clean);
    setError("");
  };

  const handlePayFull = () => {
    setAmount(String(pending));
    setError("");
  };

  const handleDeposit = () => {
    if (!isValid) {
      setError(helperText || "Enter valid amount");
      return;
    }

    if (depositType === "online") {
      console.log("👉 Razorpay flow:", numericAmount);
    } else {
      console.log("👉 Counter deposit marked:", numericAmount);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title={"Deposit Money"} />

      <View style={styles.container}>
        {/* 💰 SUMMARY */}
        <View style={styles.balanceCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.balanceLabel}>
                Pending Cash
              </Text>
              <Text style={styles.balanceAmount}>
                ₹{formatAmount(pending)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.fullBtn}
              onPress={handlePayFull}
            >
              <Text style={styles.fullBtnText}>
                Pay Full
              </Text>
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

            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.typeCard,
                  active && styles.typeCardActive,
                ]}
                onPress={() => setDepositType(item.key)}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={active ? "#fff" : Colors.primary}
                />
                <Text
                  style={[
                    styles.typeText,
                    active && { color: "#fff" },
                  ]}
                >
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
              placeholder="0"
              keyboardType="numeric"
              style={styles.input}
              maxLength={6}
            />
          </View>

          {!!(error || helperText) && (
            <Text
              style={[
                styles.helper,
                error && { color: "#DC2626" },
              ]}
            >
              {error || helperText}
            </Text>
          )}
        </View>

        {/* 💡 INFO BOX */}
        <View style={styles.infoBox}>
          <Ionicons
            name="information-circle"
            size={18}
            color="#2563EB"
          />
          <Text style={styles.infoTextBox}>
            {depositType === "online"
              ? "Pay instantly via UPI/Card. Your balance updates immediately."
              : "Deposit cash at office and mark here. Admin will verify before updating your balance."}
          </Text>
        </View>

        {/* 🔘 BUTTON */}
        <View style={{ marginTop: "auto" }}>
          <PrimaryButton
            title={
              depositType === "online"
                ? `Pay ₹${formatAmount(numericAmount)}`
                : "Mark as Deposited"
            }
            fullWidth
            disabled={!isValid}
            onPress={handleDeposit}
          />
        </View>
      </View>
    </GradientScreen>
  );
};

export default DepositScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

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
  },

  balanceAmount: {
    fontSize: 28,
    fontFamily: fontStyle.bold,
    color: Colors.primary,
    marginTop: 4,
  },

  fullBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#DCFCE7",
    borderRadius: 20,
  },

  fullBtnText: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
    fontSize: 12,
  },

  infoText: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.gray600,
  },

  /* 🔁 TYPE */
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
    fontSize: 13,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  /* INPUT */
  inputBox: {
    marginBottom: 20,
  },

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

  rupee: {
    fontSize: 18,
    marginRight: 4,
  },

  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 18,
    fontFamily: fontStyle.semiBold,
  },

  helper: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.gray600,
  },

  /* INFO */
  infoBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#EFF6FF",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  infoTextBox: {
    flex: 1,
    fontSize: 12,
    color: "#1D4ED8",
  },
});