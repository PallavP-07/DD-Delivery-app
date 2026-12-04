import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";
import { FloatingInput } from "../../src/components/common/FloatingInput";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import Toast from "react-native-toast-message";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

const PINCODE_API_BASE = "https://api.postalpincode.in/pincode";

const initialForm = {
  mobile_number: "",
  address: "",
  pincode: "",
  city: "",
  state: "",
  locality: null,
};

const initialErrors = {
  mobile_number: "",
  address: "",
  pincode: "",
  locality: "",
  city: "",
  state: "",
};

const KitDeliveryAddress = () => {
  const { setAddress } = useOnboardingStore();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState(initialErrors);
  const [loadingPincode, setLoadingPincode] = useState(false);
  const [pincodeHint, setPincodeHint] = useState(
    "Enter 6-digit pincode to auto-fill city and state",
  );
  const [postOfficeOptions, setPostOfficeOptions] = useState([]);

  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  const isValidIndianMobile = (mobile) =>
    /^[6-9]\d{9}$/.test(String(mobile || ""));
  const isValidPincode = (pincode) => /^\d{6}$/.test(String(pincode || ""));

  const resetPincodeDerivedFields = () => {
    setForm((prev) => ({
      ...prev,
      city: "",
      state: "",
      locality: null,
    }));
    setPostOfficeOptions([]);
  };

  const updateField = (key, value) => {
    if (key === "pincode") {
      setForm((prev) => ({
        ...prev,
        pincode: value,
        city: "",
        state: "",
        locality: null,
      }));

      setErrors((prev) => ({
        ...prev,
        pincode: "",
        locality: "",
        city: "",
        state: "",
      }));

      setPostOfficeOptions([]);

      if (!value) {
        setPincodeHint("Enter 6-digit pincode to auto-fill city and state");
      } else if (value.length < 6) {
        setPincodeHint(
          "City and state will appear automatically after valid pincode",
        );
      }

      return;
    }

    setForm((prev) => ({ ...prev, [key]: value }));

    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const fetchPincodeDetails = async (pincode) => {
    if (!isValidPincode(pincode)) return;

    const currentRequestId = ++requestIdRef.current;

    try {
      setLoadingPincode(true);
      setErrors((prev) => ({
        ...prev,
        pincode: "",
        locality: "",
        city: "",
        state: "",
      }));
      setPincodeHint("Fetching city and state...");

      const response = await fetch(`${PINCODE_API_BASE}/${pincode}`);
      const data = await response.json();

      if (currentRequestId !== requestIdRef.current) return;

      const result = Array.isArray(data) ? data[0] : null;
      const offices = Array.isArray(result?.PostOffice)
        ? result.PostOffice
        : [];

      if (result?.Status !== "Success" || offices.length === 0) {
        resetPincodeDerivedFields();
        setErrors((prev) => ({
          ...prev,
          pincode: result?.Message || "Invalid pincode",
        }));
        setPincodeHint("Enter a valid Indian pincode");
        return;
      }

      const options = offices.map((office, index) => ({
        label: office?.Name || `Location ${index + 1}`,
        value: `${office?.Name || "location"}-${index}`,
        raw: office,
      }));

      setPostOfficeOptions(options);

      const firstOffice = offices[0];
      const derivedCity =
        firstOffice?.District?.trim() || firstOffice?.Taluk?.trim() || "";
      const derivedState = firstOffice?.State?.trim() || "";

      setForm((prev) => ({
        ...prev,
        city: derivedCity,
        state: derivedState,
        locality: options.length === 1 ? options[0] : null,
      }));

      setPincodeHint(
        options.length > 1
          ? "Pincode found. Select area/post office if needed"
          : "City and state fetched successfully",
      );
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) return;

      resetPincodeDerivedFields();
      setErrors((prev) => ({
        ...prev,
        pincode: "Failed to fetch pincode details",
      }));
      setPincodeHint("Could not fetch location details. Please try again");
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoadingPincode(false);
      }
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!form.pincode || form.pincode.length < 6) {
      setLoadingPincode(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchPincodeDetails(form.pincode);
    }, 450);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [form.pincode]);

  const handleLocalitySelect = (item) => {
    setForm((prev) => ({
      ...prev,
      locality: item,
      city: item?.raw?.District?.trim() || item?.raw?.Taluk?.trim() || "",
      state: item?.raw?.State?.trim() || "",
    }));

    setErrors((prev) => ({
      ...prev,
      locality: "",
      city: "",
      state: "",
    }));

    setPincodeHint("Location details updated from selected post office");
  };

  const validate = () => {
    const newErrors = { ...initialErrors };

    if (!isValidIndianMobile(form.mobile_number)) {
      newErrors.mobile_number = "Enter valid 10-digit Indian mobile number";
    }

    if (!form.address?.trim()) {
      newErrors.address = "Address is required";
    } else if (form.address.trim().length < 10) {
      newErrors.address = "Address must be at least 10 characters";
    }

    if (!isValidPincode(form.pincode)) {
      newErrors.pincode = "Enter valid 6-digit pincode";
    } else if (!form.city?.trim() || !form.state?.trim()) {
      newErrors.pincode = "Enter valid pincode to fetch city and state";
    }

    if (postOfficeOptions.length > 1 && !form.locality) {
      newErrors.locality = "Please select area / post office";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const isFormValid = useMemo(() => {
    return (
      isValidIndianMobile(form.mobile_number) &&
      (form.address || "").trim().length >= 10 &&
      isValidPincode(form.pincode) &&
      !loadingPincode &&
      !!(form.city || "").trim() &&
      !!(form.state || "").trim() &&
      (postOfficeOptions.length <= 1 || !!form.locality)
    );
  }, [form, loadingPincode, postOfficeOptions]);

  const handleSubmit = () => {
    if (!validate()) {
      Toast.show({
        type: "error",
        text1: "Please fill all required fields correctly",
      });
      return;
    }

    const payload = {
      mobile_number: String(form.mobile_number || "").trim(),
      address: String(form.address || "").trim(),
      pincode: String(form.pincode || "").trim(),
      city: String(form.city || "").trim(),
      state: String(form.state || "").trim(),
    };

    console.log("Saving address payload =>", payload);

    setAddress(payload);

    Toast.show({
      type: "success",
      text1: "Address submitted successfully",
    });

    setTimeout(() => {
      router.back();
    }, 500);
  };

  return (
    <GradientScreen>
      <CommonHeader title={"Dear Dabba Delivery KIT"} />
      <BottomDrawer heightPercent={0.85}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            Enter address details where you want your kit to be delivered
          </Text>

          <FloatingInput
            label="Enter mobile number"
            required
            type="number"
            maxLength={10}
            value={form.mobile_number}
            error={errors.mobile_number}
            onChange={(v) =>
              updateField(
                "mobile_number",
                String(v || "")
                  .replace(/[^0-9]/g, "")
                  .slice(0, 10),
              )
            }
          />

          <FloatingInput
            label="Address"
            required
            multiline
            type="message"
            maxLength={200}
            hint="Include house/building, street, and nearby landmark (max 200 characters)."
            value={form.address}
            error={errors.address}
            onChange={(v) => updateField("address", v)}
          />

          <FloatingInput
            label="Pin Code"
            required
            type="number"
            maxLength={6}
            value={form.pincode}
            error={errors.pincode}
            onChange={(v) =>
              updateField(
                "pincode",
                String(v || "")
                  .replace(/[^0-9]/g, "")
                  .slice(0, 6),
              )
            }
          />

          <Text
            style={[
              styles.hintText,
              errors.pincode ? styles.hintError : styles.hintNormal,
            ]}
          >
            {errors.pincode || pincodeHint}
          </Text>

          {loadingPincode ? (
            <View style={styles.loaderRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loaderText}>Fetching city and state...</Text>
            </View>
          ) : null}

          {postOfficeOptions.length > 1 ? (
            <CommonDropdown
              label="Select area / post office"
              value={form.locality}
              options={postOfficeOptions}
              onSelect={handleLocalitySelect}
              error={errors.locality}
              disabled={loadingPincode}
            />
          ) : null}

          <FloatingInput
            label="City"
            required
            maxLength={60}
            value={form.city}
            error={errors.city}
            editable={false}
            onChange={() => {}}
          />

          <FloatingInput
            label="State"
            required
            maxLength={60}
            value={form.state}
            error={errors.state}
            editable={false}
            onChange={() => {}}
          />

          <TouchableOpacity
            style={[styles.button, !isFormValid && styles.buttonDisabled]}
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

const styles = StyleSheet.create({
  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 15,
    padding: 10,
    lineHeight: 22,
  },
  hintText: {
    fontSize: fs(12),
    marginTop: -6,
    marginBottom: 10,
    paddingHorizontal: 8,
    fontFamily: fontStyle.regular,
  },
  hintNormal: {
    color: Colors.textSecondary || "#6B7280",
  },
  hintError: {
    color: Colors.danger || "#DC2626",
  },
  loaderRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    marginTop: -2,
    marginBottom: 8,
  },
  loaderText: {
    marginLeft: 8,
    color: Colors.textDark,
    fontSize: fs(13),
    fontFamily: fontStyle.regular,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "#fff",
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
  },
});
