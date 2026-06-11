import React, { useState } from "react";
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
const engineNumberRegex = /^[A-Z0-9]{6,20}$/i;
const chassisNumberRegex = /^[A-Z0-9]{17}$/i;

const VehicleDetailsForm = () => {
  const { submitVehicleDetails, loading } = useOnboardingStore();

  const [vehicleType, setVehicleType] = useState(null);
  const [rcImage, setRcImage] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const [form, setForm] = useState({
    registration_num: "",
    owner_name: "",
    model: "",
    licence_plate_number: "",
    manufacture_year: "",
    color: "",
    vehicle_insurance_details: "",
    insurance_expiration_date: "",
    engine_number: "",
    chassis_number: "",
  });

  const [errors, setErrors] = useState({});

  const isFullVehicle =
    vehicleType?.value === "bike" || vehicleType?.value === "scotty";

  const isLightVehicle =
    vehicleType?.value === "cycle" || vehicleType?.value === "e-bike";

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const validateForm = () => {
    const err = {};

    if (!vehicleType) err.vehicleType = "Select vehicle type";

    if (isFullVehicle) {
      if (!form.registration_num.trim()) {
        err.registration_num = "Registration number required";
      } else if (!vehicleNumberRegex.test(form.registration_num.trim())) {
        err.registration_num = "Invalid registration number";
      }

      if (!form.licence_plate_number.trim()) {
        err.licence_plate_number = "Licence number required";
      } else if (!vehicleNumberRegex.test(form.licence_plate_number.trim())) {
        err.licence_plate_number = "Invalid Licence number";
      }

      if (!form.owner_name.trim()) err.owner_name = "Owner name required";
      if (!form.model.trim()) err.model = "Model required";
      if (!form.color.trim()) err.color = "Color required";

      if (!form.manufacture_year) {
        err.manufacture_year = "Manufacture year required";
      } else if (!/^\d{4}$/.test(form.manufacture_year)) {
        err.manufacture_year = "Enter valid 4-digit year";
      } else {
        const year = parseInt(form.manufacture_year);
        if (year < 1990 || year > currentYear) {
          err.manufacture_year = `Year must be between 1990 and ${currentYear}`;
        }
      }

      if (!form.engine_number.trim()) {
        err.engine_number = "Engine number required";
      } else if (!engineNumberRegex.test(form.engine_number)) {
        err.engine_number = "Invalid engine number";
      }

      if (!form.chassis_number.trim()) {
        err.chassis_number = "Chassis number required";
      } else if (!chassisNumberRegex.test(form.chassis_number)) {
        err.chassis_number = "Invalid chassis number";
      }

      if (!rcImage?.uri) {
        err.rcImage = "RC image required";
      }
    }

    if (isLightVehicle && !form.model.trim()) {
      err.model = "Model required";
    }

    return err;
  };

  const handleSubmit = async () => {
    if (loading) return;

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      Toast.show({
        type: "error",
        text1: Object.values(validationErrors)[0],
      });
      return;
    }

    try {
      const formData = new FormData();

      formData.append("vehicle_type", vehicleType.value);

      Object.keys(form).forEach((key) => {
        if (form[key]) {
          formData.append(key, String(form[key]).trim());
        }
      });

      if (rcImage?.uri) {
        formData.append("rc_image", {
          uri: rcImage.uri,
          name: rcImage.name || "rc.jpg",
          type: rcImage.type || "image/jpeg",
        });
      }
      // console.log(formData);
      await submitVehicleDetails(formData);

      Toast.show({
        type: "success",
        text1: "Vehicle details saved",
      });

      setTimeout(() => {
        router.back();
      }, 600);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    }
  };

  const Hint = ({ text }) => <Text style={styles.hint}>{text}</Text>;

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.85} headerTitle="Vehicle Details">
        <ScrollView
          contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
        >
          <CommonDropdown
            label="Vehicle Type"
            value={vehicleType}
            options={vehicleOptions}
            onSelect={setVehicleType}
          />

          {isFullVehicle && (
            <>
              <FloatingInput
                label="Registration Number"
                value={form.registration_num}
                error={errors.registration_num}
                onChange={(v) =>
                  updateField("registration_num", v.toUpperCase())
                }
                autoCapitalize="characters"
              />
              <Hint text="Format: MH12AB1234" />

              <FloatingInput
                label="Licence Number"
                value={form.licence_plate_number}
                error={errors.licence_plate_number}
                onChange={(v) =>
                  updateField("licence_plate_number", v.toUpperCase())
                }
                autoCapitalize="characters"
              />
              <Hint text="Optional: Plate number if different" />

              <FloatingInput
                label="Owner Name"
                value={form.owner_name}
                error={errors.owner_name}
                onChange={(v) => updateField("owner_name", v)}
              />
              <Hint text="Enter full name as per RC" />

              <FloatingInput
                label="Model"
                value={form.model}
                error={errors.model}
                onChange={(v) => updateField("model", v)}
              />
              <Hint text="Example: Activa 6G, Splendor Plus" />

              <FloatingInput
                label="Year Of Manufacture"
                value={form.manufacture_year}
                error={errors.manufacture_year}
                keyboardType="numeric"
                maxLength={4}
                onChange={(v) =>
                  updateField("manufacture_year", v.replace(/[^0-9]/g, ""))
                }
              />
              <Hint text={`Between 1990 and ${currentYear}`} />

              <FloatingInput
                label="Color"
                value={form.color}
                error={errors.color}
                onChange={(v) => updateField("color", v)}
              />
              <Hint text="Example: Black, Red, Blue" />

              <FloatingInput
                label="Engine Number"
                value={form.engine_number}
                error={errors.engine_number}
                onChange={(v) => updateField("engine_number", v.toUpperCase())}
                autoCapitalize="characters"
              />
              <Hint text="6–20 alphanumeric characters" />

              <FloatingInput
                label="Chassis Number"
                value={form.chassis_number}
                error={errors.chassis_number}
                onChange={(v) => updateField("chassis_number", v.toUpperCase())}
                autoCapitalize="characters"
                maxLength={17}
              />
              <Hint text="17-character vehicle identification number" />

              <TouchableOpacity onPress={() => setShowCalendar(true)}>
                <View pointerEvents="none">
                  <FloatingInput
                    label="Insurance Expiry Date"
                    value={form.insurance_expiration_date}
                  />
                </View>
              </TouchableOpacity>
              <View style={{ paddingBottom: 40 }}>
                <Text style={styles.label}>Upload RC Image*</Text>

                <ImageUploadButton value={rcImage} onChange={setRcImage} />

                {errors.rcImage && (
                  <Text style={styles.error}>{errors.rcImage}</Text>
                )}
              </View>
            </>
          )}

          {isLightVehicle && (
            <FloatingInput
              label="Model"
              value={form.model}
              error={errors.model}
              onChange={(v) => updateField("model", v)}
            />
          )}

          <PrimaryButton
            title={loading ? "Saving..." : "Save & Proceed"}
            loading={loading}
            disabled={loading}
            fullWidth
            onPress={handleSubmit}
          />
        </ScrollView>

        <Modal visible={showCalendar} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setShowCalendar(false)}
            />

            <View style={styles.bottomSheet}>
              <CustomCalendar
                mode="future"
                onSelect={(date) => {
                  updateField("insurance_expiration_date", date);
                  setShowCalendar(false);
                }}
              />
            </View>
          </View>
        </Modal>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default VehicleDetailsForm;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    paddingBottom: 40,
    marginBottom: 10,
    overflow: "hidden",
  },
  label: {
    marginTop: 16,
    marginBottom: 10,
    fontFamily: fontStyle.medium,
  },
  error: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
  },

  hint: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: -6,
    marginBottom: 10,
    fontFamily: fontStyle.regular,
  },
});
