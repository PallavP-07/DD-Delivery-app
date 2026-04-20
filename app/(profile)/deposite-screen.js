import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, Typography, fontStyle } from "../../src/theme";
import { PrimaryButton } from "../../src/components/common/primaryButton";

const METHODS = [
  { key: "upi", label: "UPI" },
  { key: "qr", label: "Scan QR" },
  { key: "bank", label: "Bank Transfer" },
];

const DepositScreen = () => {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("upi");

  const handleDeposit = () => {
    console.log({ amount, method });
  };

  return (
    <GradientScreen>
      <CommonHeader title={"Deposit Money"} />

      <View style={styles.container}>
        {/* 💰 CASH INFO */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Cash to Deposit</Text>
          <Text style={styles.balanceAmount}>₹1,248</Text>
        </View>

        {/* ✏️ INPUT */}
        <View style={styles.inputBox}>
          <Text style={styles.label}>Enter Amount</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* 💳 METHODS */}
        <View style={styles.methodBox}>
          <Text style={styles.label}>Select Payment Method</Text>

          {METHODS.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.methodItem,
                method === item.key && styles.methodActive,
              ]}
              onPress={() => setMethod(item.key)}
            >
              <Text
                style={[
                  styles.methodText,
                  method === item.key && styles.methodTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 🔘 BUTTON */}
        <View style={{ marginTop: "auto" }}>
          <PrimaryButton
            title="Proceed to Pay"
            fullWidth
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
    backgroundColor: "#E8F8E5",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 20,
  },

  balanceLabel: {
    fontSize: Typography.small,
    color: Colors.textDark,
  },

  balanceAmount: {
    fontSize: 28,
    fontFamily: fontStyle.bold,
    color: Colors.primary,
    marginTop: 6,
  },

  inputBox: {
    marginBottom: 20,
  },

  label: {
    fontSize: Typography.small,
    marginBottom: 6,
    color: Colors.textDark,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },

  methodBox: {
    marginBottom: 20,
  },

  methodItem: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
  },

  methodActive: {
    borderColor: Colors.primary,
    backgroundColor: "#F0FFF4",
  },

  methodText: {
    fontSize: 16,
    color: Colors.textDark,
  },

  methodTextActive: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },
});
