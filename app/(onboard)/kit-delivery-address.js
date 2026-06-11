import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import Toast from "react-native-toast-message";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import { router } from "expo-router";

const KitDeliveryAddress = () => {
  const { setAddress } = useOnboardingStore();
  const [form, setForm] = useState({
    mobile: "",
    address: "",
    pincode: "",
    city: "",
    state: "",
  });

  /* ---------------- UPDATE FIELD ---------------- */
  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };
  const isFormValid =
    /^\d{10}$/.test(form.mobile) &&
    form.address.trim().length >= 10 &&
    /^\d{6}$/.test(form.pincode) &&
    form.city.trim().length >= 2 &&
    form.state.trim().length >= 2;
  /* ---------------- VALIDATION ---------------- */
  const validate = () => {
    if (!/^\d{10}$/.test(form.mobile)) {
      return "Enter valid 10-digit mobile number";
    }

    if (!form.address || form.address.trim().length < 10) {
      return "Address must be at least 10 characters";
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      return "Enter valid 6-digit pincode";
    }

    if (!form.city || form.city.length < 2) {
      return "Enter valid city";
    }

    if (!form.state || form.state.length < 2) {
      return "Enter valid state";
    }

    return null;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = () => {
    const error = validate();

    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
      return;
    }
    setAddress(form);
    Toast.show({
      type: "success",
      text1: "Address submitted successfully",
    });
    setTimeout(() => {
      router.back(); // ✅ go back
    }, 500);
  };

  return (
    <GradientScreen>
      <CommonHeader title={"Dear Dabba Delivery KIT"} />
      <BottomDrawer heightPercent={0.8}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            Enter Address Details Where You Want your kit To Be Delivered
          </Text>

          {/* -------- MOBILE -------- */}
          <FloatingInput
            label="Enter mobile number"
            required
            type="number"
            maxLength={10}
            value={form.mobile}
            onChange={(v) =>
              updateField("mobile", v.replace(/[^0-9]/g, "").slice(0, 10))
            }
          />

          {/* -------- ADDRESS -------- */}
          <FloatingInput
            label="Address"
            type="message"
            required
            multiline
            value={form.address}
            onChange={(v) => updateField("address", v)}
          />

          {/* -------- PINCODE -------- */}
          <FloatingInput
            label="Pin Code"
            required
            type="number"
            value={form.pincode}
            onChange={(v) =>
              updateField("pincode", v.replace(/[^0-9]/g, "").slice(0, 6))
            }
          />

          {/* -------- CITY -------- */}
          <FloatingInput
            label="City"
            required
            value={form.city}
            onChange={(v) => updateField("city", v)}
          />

          {/* -------- STATE -------- */}
          <FloatingInput
            label="State"
            required
            value={form.state}
            onChange={(v) => updateField("state", v)}
          />

          {/* -------- BUTTON -------- */}
          <TouchableOpacity
            style={[styles.button, !isFormValid && { backgroundColor: "#ccc" }]}
            disabled={!isFormValid}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default KitDeliveryAddress;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 15,
    padding: 10,
  },

  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
});
