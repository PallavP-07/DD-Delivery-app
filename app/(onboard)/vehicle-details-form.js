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
import { useOnboardingStore } from "../../src/store/onboardingStore";

// 👉 use any toast lib (react-native-toast-message recommended)
import Toast from "react-native-toast-message";
import CustomCalendar from "../../src/components/common/CustomCalendar";
import { Modal } from "react-native";

const currentYear = new Date().getFullYear();

/* -------- VEHICLE NUMBER (INDIA FORMAT) -------- */
const vehicleNumberRegex = /^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/;
/* -------- DATE VALIDATION (INSURANCE - MUST BE FUTURE) -------- */
const validateInsuranceDate = (dateStr) => {
  if (!dateStr) return "Insurance expiry date is required";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return "Invalid date format. Use YYYY-MM-DD (e.g. 2026-03-31)";
  }

  const date = new Date(dateStr);

  if (isNaN(date.getTime())) {
    return "Invalid date. Please enter a real calendar date";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date <= today) {
    return "Insurance expiry must be a future date";
  }

  return null;
};

/* -------- YEAR VALIDATION -------- */
const validateYear = (year) => {
  if (!year) return "Manufacture year is required";

  if (!/^\d{4}$/.test(year)) {
    return "Year must be 4 digits (e.g. 2022)";
  }

  const y = parseInt(year);

  if (y < 1990) {
    return "Vehicle is too old (must be after 1990)";
  }

  if (y > currentYear) {
    return "Manufacture year cannot be in future";
  }

  return null;
};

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
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const { submitVehicleDetails, loading } = useOnboardingStore();

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* ---------------- VALIDATION ---------------- */
  const validateForm = () => {
    if (!form.vehicle_type) return "Please select vehicle type (bike/car/etc)";

    if (!form.registration_num) return "Registration number is required";

    if (!vehicleNumberRegex.test(form.registration_num))
      return "Invalid registration number (e.g. MH12AB1234)";

    if (!form.licence_plate_number) return "License plate number is required";

    if (!vehicleNumberRegex.test(form.licence_plate_number.toUpperCase()))
      return "Invalid license plate format (e.g. DL8CAF1234)";

    if (!form.owner_name || form.owner_name.trim().length < 3)
      return "Owner name must be at least 3 characters";

    if (!form.model) return "Vehicle model is required";

    const yearError = validateYear(form.manufacture_year);
    if (yearError) return yearError;

    if (!form.color) return "Vehicle color is required";

    if (!form.engine_number || form.engine_number.length < 10)
      return "Engine number must be at least 10 characters";

    if (!form.chassis_number || form.chassis_number.length < 10)
      return "Chassis number must be at least 10 characters";
    const dateError = validateInsuranceDate(form.insurance_expiration_date);
    if (dateError) return dateError;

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
    console.log(form);
    try {
      await submitVehicleDetails(form);

      Toast.show({
        type: "success",
        text1: "Vehicle details saved successfully",
      });

      router.back(); // go back to accordion
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to save vehicle details",
      });
    }
  };
  const Hint = ({ text }) => <Text style={styles.hintText}>{text}</Text>;
  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.85} headerTitle="Vehicle Details">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16 }}
        >
          <Text style={styles.sectionTitle}>Vehicle Details</Text>

          <Text style={styles.desc}>
            Enter the details below so we can get to know and serve you better
          </Text>

          <FloatingInput
            label="Vehicle Type"
            required
            value={form.vehicle_type}
            onChange={(v) => updateField("vehicle_type", v)}
          />
          <Hint text="Enter type like Bike or Car" />
          <FloatingInput
            label="Vehicle Registration Number"
            required
           value={form.registration_num?.toUpperCase()}
            onChange={(v) => updateField("registration_num", v)}
          />
          <Hint text="Format: MH12AB1234" />
          <FloatingInput
            label="License Plate Number"
            required
            value={form.licence_plate_number}
            onChange={(v) =>
              updateField("licence_plate_number", v.toUpperCase())
            }
          />
          <Hint text="Same as vehicle number (e.g. DL8CAF1234)" />

          <FloatingInput
            label="Owner Name"
            required
            value={form.owner_name}
            onChange={(v) => updateField("owner_name", v)}
          />
          <Hint text="Name as per RC book" />
          <FloatingInput
            label="Model"
            required
            value={form.model}
            onChange={(v) => updateField("model", v)}
          />
          <Hint text="e.g. Activa 6G, Swift VXI" />
          <FloatingInput
            label="Year of Manufacture"
            required
            type="number"
            maxLength={4}
            value={form.manufacture_year}
            onChange={(v) => updateField("manufacture_year", v)}
          />
          <Hint text="Enter 4-digit year (e.g. 2022)" />
          <FloatingInput
            label="Color"
            required
            value={form.color}
            onChange={(v) => updateField("color", v)}
          />

          <FloatingInput
            label="Vehicle Insurance Details"
            value={form.vehicle_insurance_details}
            onChange={(v) => updateField("vehicle_insurance_details", v)}
          />
          <Hint text="Optional: Insurance company or policy details" />
          <TouchableOpacity onPress={() => setShowCalendar(true)}>
            <FloatingInput
              label="Insurance Expiry Date"
              required
              value={form.insurance_expiration_date}
              editable={false}
              pointerEvents="none"
            />
            <Hint text="Select a future expiry date" />
          </TouchableOpacity>

          <FloatingInput
            label="Engine Number"
            required
            value={form.engine_number}
            onChange={(v) => updateField("engine_number", v)}
          />
          <Hint text="Minimum 10 characters (as per RC)" />
          <FloatingInput
            label="Chassis Number"
            required
            value={form.chassis_number}
            onChange={(v) => updateField("chassis_number", v)}
          />
          <Hint text="Usually 17 characters (VIN number)" />
          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]}
            disabled={loading}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>
              {loading ? "Saving..." : "Save & Proceed"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
        <Modal visible={showCalendar} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            {/* CLICK OUTSIDE CLOSE */}
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setShowCalendar(false)}
            />

            <View style={styles.bottomSheet}>
              {/* 🔥 IMPORTANT: future mode */}
              <CustomCalendar
                mode="future"
                selectedDate={selectedDate}
                onSelect={(date) => setSelectedDate(date)}
              />

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => {
                  if (!selectedDate) return;

                  updateField("insurance_expiration_date", selectedDate);
                  setShowCalendar(false);
                }}
              >
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  bottomSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 80,
    maxHeight: "80%",
  },

  doneBtn: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },

  doneText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
  hintText: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: -6,
    marginBottom: 8,
    fontFamily: fontStyle.regular,
  },
});
