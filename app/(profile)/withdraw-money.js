import React, { useState } from "react";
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
import { G } from "react-native-svg";
import CommonHeader from "../../src/components/common/stackHeader";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { Colors, fontStyle, Radius, Typography } from "../../src/theme";

const QUICK_AMOUNTS = [50, 100, 300, 500, 750, 1000];

export default function WithdrawMoney() {
  const [amount, setAmount] = useState("1000");

  const handleQuickSelect = (value) => {
    setAmount(String(value));
  };

  const isValid = Number(amount) > 0;

  return (
    <GradientScreen>
      <CommonHeader title={"Withdraw Money"} />

      <SafeAreaView style={styles.container}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            {/* AMOUNT INPUT */}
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

            {/* QUICK BUTTONS */}
            <View style={styles.quickContainer}>
              {QUICK_AMOUNTS.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.quickBtn,
                    amount === String(item) && styles.activeQuick,
                  ]}
                  onPress={() => handleQuickSelect(item)}
                >
                  <Text
                    style={[
                      styles.quickText,
                      amount === String(item) && styles.activeQuickText,
                    ]}
                  >
                    Rs. {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* CONTINUE BUTTON */}
            <TouchableOpacity
              style={[styles.continueBtn, !isValid && { opacity: 0.5 }]}
              disabled={!isValid}
              onPress={() => {
                Keyboard.dismiss();
                console.log("Withdraw:", amount);
              }}
            >
              <Text style={styles.continueText}>Continue</Text>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </SafeAreaView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  amountBox: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#eaeaea",
  },

  input: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1b7f2a",
    textAlign: "center",
  },

  quickContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
    marginHorizontal: 10,
  },

  quickBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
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
    fontSize: 16,
    fontWeight: "600",
  },
});
