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
import { fs } from "../../src/utils/scale";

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
    const ownerName = form.owner_name.trim();
    if (!vehicleType) err.vehicleType = "Select vehicle type";
    if (isFullVehicle) {
      if (!form.registration_num.trim()) {
        err.registration_num = "Registration number required";
      } else if (!vehicleNumberRegex.test(form.registration_num.trim())) {
        err.registration_num =
          "Enter a valid registration number (e.g. MH12AB1234).";
      }

      if (!form.licence_plate_number.trim()) {
        err.licence_plate_number = "Licence number required";
      } else if (!vehicleNumberRegex.test(form.licence_plate_number.trim())) {
        err.licence_plate_number = "Invalid Licence number";
      }

      if (!ownerName) {
        err.owner_name = "Please enter the owner's full name.";
      } else if (!/^[A-Za-z\s.'-]{3,60}$/.test(ownerName)) {
        err.owner_name = "Owner name should contain only letters.";
      }
      if (form.model.trim().length < 2)
        err.model = "Please enter the vehicle model.";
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
      if (!form.insurance_expiration_date) {
        err.insurance_expiration_date = "Select insurance expiry date";
      }

      if (!rcImage?.uri) {
        err.rcImage = "Please upload a clear photo of the RC.";
      }
    }

    if (isLightVehicle && !form.model.trim()) {
      err.model = "Please enter the vehicle model.";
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
        text1: "Your vehicle details have been submitted.",
      });

      setTimeout(() => {
        router.back();
      }, 600);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Couldn't save vehicle details. Please try again.",
      });
    }
  };
  const handleRcChange = (image) => {
    setRcImage(image);

    setErrors((prev) => ({
      ...prev,
      rcImage: null,
    }));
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
            error={errors.vehicleType}
          />

          {isFullVehicle && (
            <>
              <FloatingInput
                label="Registration Number (RC)"
                maxLength={12}
                value={form.registration_num}
                error={errors.registration_num}
                onChange={(v) =>
                  updateField("registration_num", v.toUpperCase())
                }
                autoCapitalize="characters"
              />
              <Hint text="Enter the registration number exactly as mentioned in the RC." />

              <FloatingInput
                label="Number Plate Registration"
                maxLength={12}
                value={form.licence_plate_number}
                error={errors.licence_plate_number}
                onChange={(v) =>
                  updateField("licence_plate_number", v.toUpperCase())
                }
                autoCapitalize="characters"
                required
              />
              <Hint text="Example: MH12AB1234" />

              <FloatingInput
                label="Owner Name"
                maxLength={60}
                required
                value={form.owner_name}
                error={errors.owner_name}
                onChange={(v) => updateField("owner_name", v)}
              />
              <Hint text="Enter owner's full name as per RC." />

              <FloatingInput
                label="Model"
                maxLength={40}
                required
                value={form.model}
                error={errors.model}
                onChange={(v) => updateField("model", v)}
              />
              <Hint text="Example: Activa 6G, Splendor Plus" />

              <FloatingInput
                label="Year Of Manufacture"
                required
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
                maxLength={20}
                required
                value={form.color}
                error={errors.color}
                onChange={(v) => updateField("color", v)}
              />
              <Hint text="Color as mentioned in the RC." />

              <FloatingInput
                label="Engine Number"
                maxLength={20}
                required
                value={form.engine_number}
                error={errors.engine_number}
                onChange={(v) =>
                  updateField(
                    "engine_number",
                    v.replace(/\s/g, "").toUpperCase(),
                  )
                }
                autoCapitalize="characters"
              />
              <Hint text="Only letters and numbers. No spaces." />

              <FloatingInput
                label="Chassis Number"
                required
                value={form.chassis_number}
                error={errors.chassis_number}
                onChange={(v) =>
                  updateField(
                    "chassis_number",
                    v.replace(/\s/g, "").toUpperCase(),
                  )
                }
                autoCapitalize="characters"
                maxLength={17}
              />
              <Hint text="Enter the 17-character chassis number from the RC." />

              <TouchableOpacity onPress={() => setShowCalendar(true)}>
                <View pointerEvents="none">
                  <FloatingInput
                    label="Insurance Expiry Date"
                    required
                    maxLength={10}
                    value={form.insurance_expiration_date}
                    error={errors.insurance_expiration_date}
                  />
                </View>
              </TouchableOpacity>
              <View style={{ paddingBottom: 40 }}>
                <Text style={styles.label}>
                  Upload RC Image{" "}
                  <Text style={{ color: Colors.brandRed }}>*</Text>
                </Text>

                <ImageUploadButton value={rcImage} onChange={handleRcChange} />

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
              maxLength={40}
              error={errors.model}
              onChange={(v) => updateField("model", v)}
            />
          )}

          <PrimaryButton
            title={loading ? "Saving vehicle details..." : "Save & Proceed"}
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
    fontSize: fs(12),
    marginTop: 4,
  },

  hint: {
    fontSize: fs(12),
    color: Colors.gray500,
    marginTop: -6,
    marginBottom: 10,
    fontFamily: fontStyle.regular,
  },
});
