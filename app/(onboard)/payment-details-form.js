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
import { Colors, fontStyle } from "../../src/theme";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";

const PaymentForm = () => {
  const [form, setForm] = useState({
    account_name: "",
    account_number: "",
    ifsc: "",
    payout_cycle: "daily",
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = () => {
    console.log("PAYLOAD:", form);
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.9} headerTitle="Bank & Payment Setup">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* -------- HEADER -------- */}
          <Text style={styles.subText}>
            DearDabba to Delivery partner Payment Setup
          </Text>

          {/* -------- BANK DETAILS -------- */}
          <Text style={styles.sectionTitle}>Bank Account Holder Name</Text>

          <FloatingInput
            label="Account holder name"
            required
            value={form.account_name}
            onChange={(v) => updateField("account_name", v)}
          />

          <FloatingInput
            label="Account Number"
            required
            value={form.account_number}
            onChange={(v) => updateField("account_number", v)}
          />

          <FloatingInput
            label="IFSC Code"
            required
            value={form.ifsc}
            onChange={(v) => updateField("ifsc", v)}
          />

          {/* -------- PAYMENT PERIOD -------- */}
          <Text style={styles.sectionTitle}>Select Your Time– Period</Text>

          <SelectionItem
            label="Daily"
            type="radio"
            selected={form.payout_cycle === "daily"}
            onPress={() => updateField("payout_cycle", "daily")}
          />

          <SelectionItem
            label="Weekly"
            type="radio"
            selected={form.payout_cycle === "weekly"}
            onPress={() => updateField("payout_cycle", "weekly")}
          />

          <SelectionItem
            label="Fortnightly"
            type="radio"
            selected={form.payout_cycle === "fortnightly"}
            onPress={() => updateField("payout_cycle", "fortnightly")}
          />

          <SelectionItem
            label="Monthly"
            type="radio"
            selected={form.payout_cycle === "monthly"}
            onPress={() => updateField("payout_cycle", "monthly")}
          />

          {/* -------- INFO TEXT -------- */}
          <Text style={styles.infoText}>
            Your payment will be created by 11:59 pm
          </Text>

          {/* -------- BUTTON -------- */}
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Save & Proceed</Text>
          </TouchableOpacity>
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PaymentForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  subText: {
    fontSize: 13,
    color: Colors.gray600,
    marginBottom: 12,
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
