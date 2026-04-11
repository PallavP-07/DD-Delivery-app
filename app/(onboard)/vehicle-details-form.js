import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";
import { router } from "expo-router";

import { Colors, fontStyle } from "../../src/theme";
import { FloatingInput } from "../../src/components/common/FloatingInput";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import CustomCalendar from "../../src/components/common/CustomCalendar";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import ImageUploadButton from "../../src/components/common/ImageUploadButton";
import { PrimaryButton } from "../../src/components/common/primaryButton";

const currentYear = new Date().getFullYear();

const vehicleOptions = [
  { label: "Bike", value: "bike" },
  { label: "Scooty", value: "scotty" },
  { label: "Cycle", value: "cycle" },
  { label: "EV Bike", value: "e-bike" },
];

const vehicleNumberRegex = /^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}$/i;

const VehicleDetailsForm = () => {
  const { submitVehicleDetails, loading } = useOnboardingStore();

  const [vehicleType, setVehicleType] = useState(null);
  const [rcImage, setRcImage] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const [form, setForm] = useState({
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
  const isFullVehicle =
    vehicleType?.value === "bike" || vehicleType?.value === "scotty";

  const isLightVehicle =
    vehicleType?.value === "cycle" || vehicleType?.value === "e-bike";

  useEffect(() => {
    if (vehicleType) {
      console.log("Selected Vehicle:", vehicleType.value);

      if (isFullVehicle) {
        console.log("Full Form Open (Bike/Scooty)");
      } else if (isLightVehicle) {
        console.log("Minimal Form (Cycle/E-Bike)");
      }
    }
  }, [vehicleType]);
  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /* 🔥 RESET FORM WHEN TYPE CHANGES */
  useEffect(() => {
    setForm({
      registration_num: "",
      licence_plate_number: "",
      owner_name: "",
      model: "",
      manufacture_year: "",
      color: "",
      insurance_expiration_date: "",
      engine_number: "",
      vehicle_insurance_details: "",
      chassis_number: "",
    });
    setRcImage(null);
  }, [vehicleType]);

  const validateForm = () => {
    const errors = {};

    if (!vehicleType) {
      errors.vehicleType = "Select vehicle type";
    }

    /* ---------------- FULL VEHICLE ---------------- */
    if (isFullVehicle) {
      if (!form.registration_num?.trim()) {
        errors.registration_num = "Registration number required";
      } else if (!vehicleNumberRegex.test(form.registration_num)) {
        errors.registration_num = "Invalid registration number";
      }

      if (!form.owner_name?.trim()) {
        errors.owner_name = "Owner name required";
      }

      if (!form.model?.trim()) {
        errors.model = "Model required";
      }
      if (!form.color?.trim()) {
        errors.color = "Color required";
      }

      if (!form.manufacture_year) {
        errors.manufacture_year = "Manufacture year required";
      } else if (!/^\d{4}$/.test(form.manufacture_year)) {
        errors.manufacture_year = "Enter valid 4-digit year";
      } else {
        const year = parseInt(form.manufacture_year);
        if (year < 1990 || year > currentYear) {
          errors.manufacture_year = `Year must be between 1900 and ${currentYear}`;
        }
      }

      // 👉 Make these optional OR conditionally required
      if (!form.engine_number?.trim()) {
        errors.engine_number = "Engine number required";
      } else if (!engineNumberRegex.test(form.engine_number)) {
        errors.engine_number = "Invalid engine number (6–20 alphanumeric)";
      }

      if (!form.chassis_number?.trim()) {
        errors.chassis_number = "Chassis number required";
      } else if (!chassisNumberRegex.test(form.chassis_number)) {
        errors.chassis_number = "Invalid chassis number (17 characters)";
      }

      if (!rcImage) {
        errors.rcImage = "RC image required";
      }
    }

    /* ---------------- LIGHT VEHICLE ---------------- */
    if (isLightVehicle) {
      // keep it minimal but NOT empty
      if (!form.model?.trim()) {
        errors.model = "Model required";
      }

      // optional: prevent garbage input
      if (form.manufacture_year && !/^\d{4}$/.test(form.manufacture_year)) {
        errors.manufacture_year = "Invalid year";
      }
    }

    return errors;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];

      Toast.show({
        type: "error",
        text1: firstError,
      });

      return;
    }

    try {
      const formData = new FormData();
      formData.append("vehicle_type", vehicleType.value);

      if (isFullVehicle) {
        Object.keys(form).forEach((key) => {
          if (form[key]) {
            formData.append(key, String(form[key]));
          }
        });

        formData.append("rc_image", {
          uri: rcImage.uri,
          name: rcImage.name,
          type: rcImage.type,
        });
      }
      await submitVehicleDetails(formData);

      Toast.show({
        type: "success",
        text1: "Vehicle details saved",
      });

      router.back();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    }
  };
  const Hint = ({ text }) => <Text style={styles.hintText}>{text}</Text>;
  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />
      <BottomDrawer heightPercent={0.85} headerTitle="Vehicle Details">
        <ScrollView
          contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* VEHICLE TYPE */}
          <CommonDropdown
            label="Vehicle Type"
            value={vehicleType}
            options={vehicleOptions}
            onSelect={setVehicleType}
          />

          {/* COMMON */}

          {/* BIKE FORM */}
          {isFullVehicle && (
            <>
              <FloatingInput
                label="Registration Number"
                value={form.registration_num}
                onChange={(v) =>
                  updateField("registration_num", v.toUpperCase())
                }
              />
              <FloatingInput
                label="License Plate Number"
                value={form.licence_plate_number}
                onChange={(v) =>
                  updateField("licence_plate_number", v.toUpperCase())
                }
              />

              <FloatingInput
                label="Owner Name"
                value={form.owner_name}
                onChange={(v) => updateField("owner_name", v)}
              />

              <FloatingInput
                label="Model"
                value={form.model}
                onChange={(v) => updateField("model", v)}
              />

              <FloatingInput
                label="Year Of Manufacture"
                value={form.manufacture_year}
                onChange={(v) =>
                  updateField("manufacture_year", v.replace(/[^0-9]/g, ""))
                }
                keyboardType="numeric"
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
                  value={form.insurance_expiration_date}
                  editable={false}
                  pointerEvents="none"
                />
              </TouchableOpacity>

              <FloatingInput
                label="Engine Number"
                value={form.engine_number}
                onChange={(v) => updateField("engine_number", v.toUpperCase())}
              />
              <FloatingInput
                label="Color"
                value={form.color}
                onChange={(v) => updateField("color", v)}
              />

              <FloatingInput
                label="Chassis Number"
                value={form.chassis_number}
                onChange={(v) => updateField("chassis_number", v.toUpperCase())}
              />

              <Text
                style={{
                  marginTop: 16,
                  marginBottom: 10,
                  fontFamily: fontStyle.medium,
                }}
              >
                Upload RC Image*
              </Text>
              <View style={{ marginBottom: 20 }}>
                <ImageUploadButton
                  label="Upload RC"
                  value={rcImage}
                  onChange={setRcImage}
                />
              </View>
            </>
          )}
          {/* NON BIKE */}
          {isLightVehicle && (
            <FloatingInput
              label="Model (Optional)"
              value={form.model}
              onChange={(v) => updateField("model", v)}
            />
          )}

          <PrimaryButton
            fullWidth
            title={loading ? "Saving..." : "Save & Proceed"}
            loading={loading}
            disabled={loading}
            onPress={handleSubmit}
          />
        </ScrollView>

        {/* CALENDAR */}
        <Modal visible={showCalendar} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setShowCalendar(false)}
            />

            <View style={styles.bottomSheet}>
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
