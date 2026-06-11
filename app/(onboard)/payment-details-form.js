import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";

import { router } from "expo-router";
import { Colors, fontStyle, Typography } from "../../src/theme";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";

import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";

const PaymentForm = () => {
  const [form, setForm] = useState({
    account_name: "",
    account_number: "",
    ifsc: "",
    payout_cycle: "daily",
  });

  const { submitBankDetails, loading } = useOnboardingStore();

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };
  /* ---------------- VALIDATION ---------------- */

  const validateForm = () => {
    // Account holder name
    if (!form.account_name || form.account_name.trim().length < 3) {
      return "Account holder name must be at least 3 characters";
    }

    // Account number (9–18 digits typical India)
    if (!/^\d{9,18}$/.test(form.account_number)) {
      return "Account number must be 9–18 digits";
    }

    // IFSC (India format)
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.toUpperCase())) {
      return "Invalid IFSC code (e.g. SBIN0001234)";
    }

    return null;
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async () => {
    const error = validateForm();

    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
      return;
    }

    try {
      // 🔥 Normalize + Map to backend payload
      const payload = {
        account_holder_name: form.account_name.trim(),
        account_number: form.account_number,
        ifsc_code: form.ifsc.toUpperCase(),
        payout_period: form.payout_cycle,
      };

      await submitBankDetails(payload);

      Toast.show({
        type: "success",
        text1: "Bank details saved successfully",
      });

      router.back();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to save bank details",
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle="Bank & Payment Setup">
        <View style={{ padding: 10 }}>
          {/* HEADER */}
          <Text style={styles.subText}>
            DearDabba to Delivery partner Payment Setup
          </Text>

          {/* ACCOUNT NAME */}
          <Text style={styles.sectionTitle}>Bank Account Holder Name</Text>

          <FloatingInput
            label="Account holder name"
            required
            value={form.account_name}
            onChange={(v) => updateField("account_name", v)}
          />

          {/* ACCOUNT NUMBER */}
          <FloatingInput
            label="Account Number"
            required
            keyboardType="number-pad"
            value={form.account_number}
            onChange={(v) =>
              updateField("account_number", v.replace(/[^0-9]/g, ""))
            }
          />

          {/* IFSC */}
          <FloatingInput
            label="IFSC Code"
            required
            value={form.ifsc}
            onChange={(v) => updateField("ifsc", v)}
          />

          {/* PAYOUT */}
          <Text style={styles.sectionTitle}>Select Your Time–Period</Text>

          {["weekly", "fortnightly", "monthly"].map((item) => (
            <SelectionItem
              key={item}
              label={item.charAt(0).toUpperCase() + item.slice(1)}
              type="radio"
              selected={form.payout_cycle === item}
              onPress={() => updateField("payout_cycle", item)}
            />
          ))}

          {/* INFO */}
          <Text style={styles.infoText}>
            Your payment will be processed by 11:59 PM
          </Text>

          {/* BUTTON */}
          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]}
            disabled={loading}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>
              {loading ? "Saving..." : "Save & Proceed"}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PaymentForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  subText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 16,
    marginBottom: 6,
  },

  infoText: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 16,
    textAlign: "center",
  },

  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
});
