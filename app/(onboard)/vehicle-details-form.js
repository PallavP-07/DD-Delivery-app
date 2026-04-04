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

const VehicleDetailsForm = () => {
  const [form, setForm] = useState({
    vehicle_type: "",
    registration_num: "",
    licence_plate_number: "",
    owner_name: "",
    model: "",
    manufacture_year: "",
    color: "",
    vehicle_insurance_details: "",
    insurance_expiration_date: "",
    engine_number: "",
    chassis_number: "",
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = () => {
    console.log("PAYLOAD:", form);

    // 👉 call API here
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.85} headerTitle="Documents verification">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Vehicle Details</Text>

          <Text style={styles.desc}>
            Enter the details below so we can get to know and serve you better
          </Text>

          {/* -------- VEHICLE TYPE -------- */}
          <FloatingInput
            label="Vehicle Type"
            required
            value={form.vehicle_type}
            onChange={(v) => updateField("vehicle_type", v)}
          />

          {/* -------- REG NUMBER -------- */}
          <FloatingInput
            label="Vehicle Registration Number"
            required
            value={form.registration_num}
            onChange={(v) => updateField("registration_num", v)}
          />

          {/* -------- LICENSE PLATE -------- */}
          <FloatingInput
            label="License Plate Number"
            required
            value={form.licence_plate_number}
            onChange={(v) => updateField("licence_plate_number", v)}
          />

          {/* -------- OWNER NAME -------- */}
          <FloatingInput
            label="Owner Name"
            required
            value={form.owner_name}
            onChange={(v) => updateField("owner_name", v)}
          />

          {/* -------- MODEL -------- */}
          <FloatingInput
            label="Model"
            required
            value={form.model}
            onChange={(v) => updateField("model", v)}
          />

          {/* -------- YEAR -------- */}
          <FloatingInput
            label="Year of Manufacture"
            required
            type="number"
            value={form.manufacture_year}
            onChange={(v) => updateField("manufacture_year", v)}
          />

          {/* -------- COLOR -------- */}
          <FloatingInput
            label="Color"
            required
            value={form.color}
            onChange={(v) => updateField("color", v)}
          />

          {/* -------- INSURANCE DETAILS -------- */}
          <FloatingInput
            label="Vehicle Insurance Details"
            value={form.vehicle_insurance_details}
            onChange={(v) => updateField("vehicle_insurance_details", v)}
          />

          {/* -------- EXPIRY DATE -------- */}
          <FloatingInput
            label="Expiration Date"
            required
            value={form.insurance_expiration_date}
            onChange={(v) => updateField("insurance_expiration_date", v)}
          />

          {/* -------- ENGINE NUMBER -------- */}
          <FloatingInput
            label="Engine Number"
            required
            value={form.engine_number}
            onChange={(v) => updateField("engine_number", v)}
          />

          {/* -------- CHASSIS NUMBER -------- */}
          <FloatingInput
            label="Chassis Number"
            required
            value={form.chassis_number}
            onChange={(v) => updateField("chassis_number", v)}
          />

          {/* -------- BUTTON -------- */}
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Save & Proceed</Text>
          </TouchableOpacity>
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default VehicleDetailsForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    color: Colors.gray600,
    marginBottom: 10,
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
