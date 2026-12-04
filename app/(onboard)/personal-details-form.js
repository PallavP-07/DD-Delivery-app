import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";
import { router } from "expo-router";

import { Colors, Typography, fontStyle } from "../../src/theme";
import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import ImageUploadButton from "../../src/components/common/ImageUploadButton";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { useAddressStore } from "../../src/store/address.store";
import AddressPickerModal from "../../src/components/common/AddressMapModel";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import { ENV } from "../../src/constants/env";
import CustomCalendar from "../../src/components/common/CustomCalendar";
import { Modal } from "react-native";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import { useAuthStore } from "../../src/store/authStore";
import { fs } from "../../src/utils/scale";

const shiftMap = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  lateNight: "Late Night",
  pickupDropDay: "Morning",
  pickupDropNight: "Night",
};

const shiftTimings = {
  morning: { start: "06:00:00", end: "11:00:00" },
  afternoon: { start: "11:00:00", end: "16:00:00" },
  evening: { start: "16:00:00", end: "19:00:00" },
  night: { start: "19:00:00", end: "00:00:00" },
  lateNight: { start: "00:00:00", end: "06:00:00" },
  pickupDropDay: { start: "07:00:00", end: "14:00:00" },
  pickupDropNight: { start: "14:00:00", end: "21:00:00" },
};
const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const MAX_DOB_AGE = 60;

const calculateAge = (dob) => {
  const birthDate = new Date(dob);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();

  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};
const PersonalDetailsForm = () => {
  /* ---------------- STATE ---------------- */
  const { addressData } = useAddressStore();
  const { submitBasicInfo, loading } = useOnboardingStore();
  const user = useAuthStore((s) => s.user);

  const [form, setForm] = useState({
    fullName: "",
    mobile: user?.mobile_number,
    whatsapp: "",
    email: "",
    dob: "",
    age: "",
    address: "",
    company: "",
    insuranceNumber: "",
  });

  const [whatsappSame, setWhatsappSame] = useState(true);
  const [isHandicap, setIsHandicap] = useState("no");
  const [hasInsurance, setHasInsurance] = useState("yes");
  const [profileImage, setProfileImage] = useState(null);
  const [deliveryType, setDeliveryType] = useState([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [workingDay, setWorkingDay] = useState(null);
  const [isInsuranceRequired, setIsInsuranceRequired] = useState(0);
  const [gender, setGender] = useState(null);

  const validateForm = () => {
    if (!form.fullName) return "Full name is required";

    if (!/^\d{10}$/.test(form.mobile)) return "Enter valid mobile number";

    if (!whatsappSame && !/^\d{10}$/.test(form.whatsapp))
      return "Enter valid WhatsApp number";

    if (!form.email || !/\S+@\S+\.\S+/.test(form.email))
      return "Enter valid email";

    if (!form.dob) return "Select date of birth";

    const age = calculateAge(form.dob);
    if (age < 18) return "You must be at least 18 years old";
    if (age > MAX_DOB_AGE) return `You must be ${MAX_DOB_AGE} or younger`;

    if (!gender?.value) return "Select gender";
    // if (!addressData || !addressData?.lat || !addressData?.lng)
    //   return "Select address from map";

    if (deliveryType.length === 0) return "Select delivery type";
    if (!workingDay) return "Select working shift";

    return null;
  };
  useEffect(() => {
    if (whatsappSame) {
      updateField("whatsapp", form.mobile);
    }
  }, [whatsappSame, form.mobile]);
  const getFullAddress = () => {
    if (!addressData) return "";

    return [
      addressData.room,
      addressData.floor,
      addressData.building,
      addressData.landmark,
      addressData.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };
  useEffect(() => {
    if (showCalendar && form.dob) {
      setSelectedDate(form.dob);
    }
  }, [showCalendar]);
  const toggleDeliveryType = (type) => {
    setDeliveryType((prev) => {
      // If tiffin selected → clear others
      if (type === "tiffin") {
        return prev.includes("tiffin") ? [] : ["tiffin"];
      }

      // If restaurant/homeChef selected → remove tiffin
      let updated = prev.filter((t) => t !== "tiffin");

      if (updated.includes(type)) {
        return updated.filter((t) => t !== type);
      } else {
        return [...updated, type];
      }
    });
  };

  useEffect(() => {
    if (hasInsurance === "yes") {
      setIsInsuranceRequired(0);
    }
  }, [hasInsurance]);
  const createPayload = () => {
    return {
      full_name: form.fullName,
      mobile_no: user?.mobile_number,
      whatsApp_number: whatsappSame ? form.mobile : form.whatsapp,
      email: form.email,
      DOB: form.dob,
      age: Number(form.age),
      gender: gender?.value,
      city: addressData?.landmark || "",
      is_handicap: isHandicap === "yes" ? 1 : 0,
      is_health_insurance: hasInsurance === "yes" ? 1 : 0,
      insurance_number: form.insuranceNumber,
      insurance_company: form.company,
      delivery_type: deliveryType.join(","),
      work_shift: shiftMap[workingDay],
      start_time: shiftTimings[workingDay]?.start,
      end_time: shiftTimings[workingDay]?.end,
      is_insurance_required: isInsuranceRequired,
      // ✅ ADDRESS (CORRECT)
      room: addressData?.room,
      floor: addressData?.floor,
      building_complex_name: addressData?.building,
      pin_code: addressData?.pincode,
      landmark: addressData?.landmark,
      longitude: addressData?.longitude,
      latitude: addressData?.latitude,
    };
  };
  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    const error = validateForm();

    if (error) {
      alert(error);
      return;
    }

    try {
      const payload = createPayload();

      const formData = new FormData();

      Object.keys(payload).forEach((key) => {
        if (payload[key] !== undefined && payload[key] !== null) {
          formData.append(key, String(payload[key]));
        }
      });
      if (profileImage) {
        formData.append("profile_picture", {
          uri: profileImage.uri,
          name: `profile_${Date.now()}.jpg`,
          type: profileImage.type || "image/jpeg",
        });
      }
      console.log(formData);
      // 🔥 CALL ZUSTAND STORE
      const res = await submitBasicInfo(formData);
      console.log(res.data);
      Toast.show({
        type: "success",
        text1: "Success",
      });
      setTimeout(() => {
        router.back(); // ✅ go back to onboarding screen
      }, 500);
    } catch (e) {
      console.log(e);
      alert("Something went wrong");
    }
  };
  const isTiffin = deliveryType.includes("tiffin");
  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.86} headerTitle="Personal Information">
        <ScrollView
          style={{ padding: 10 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.desc}>
            Enter the details below so we can get to know and serve you better
          </Text>

          {/* ---------------- BASIC DETAILS ---------------- */}
          <Text style={styles.sectionTitle}>Basic Details</Text>

          <FloatingInput
            label="Full Name"
            required
            maxLength={60}
            hint="Enter your name as shown on your official documents."
            value={form.fullName}
            onChange={(v) => updateField("fullName", v)}
          />

          <FloatingInput
            label="Mobile Number"
            required
            editable={false}
            type="number"
            maxLength={10}
            value={form.mobile}
            onChange={(v) => updateField("mobile", v)}
          />

          <Text style={styles.helper}>
            Provide your WhatsApp number to get insights on ratings menu, etc
          </Text>

          <SelectionItem
            label="My WhatsApp number is same as above"
            type="radio"
            selected={whatsappSame}
            onPress={() => setWhatsappSame(true)}
          />

          <SelectionItem
            label="I have a different WhatsApp number"
            type="radio"
            selected={!whatsappSame}
            onPress={() => setWhatsappSame(false)}
          />

          {!whatsappSame && (
            <FloatingInput
              label="WhatsApp Number"
              required
              type="number"
              maxLength={10}
              hint="Enter a 10-digit mobile number."
              value={form.whatsapp}
              onChange={(v) => updateField("whatsapp", v)}
            />
          )}

          <FloatingInput
            label="Email Address"
            required
            type="email"
            maxLength={254}
            hint="Use a valid email address, for example name@example.com."
            value={form.email}
            onChange={(v) => updateField("email", v)}
          />

          <TouchableOpacity onPress={() => setShowCalendar(true)}>
            <FloatingInput
              label="Date of Birth"
              maxLength={10}
              value={form.dob}
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <FloatingInput
                label="Age"
                maxLength={3}
                value={form.age}
                editable={false}
                onChange={(v) => updateField("age", v)}
              />
            </View>

            <View style={{ flex: 1, marginLeft: 8 }}>
              <CommonDropdown
                label="Gender"
                value={gender}
                options={genderOptions}
                onSelect={(item) => {
                  setGender(item); // 🔥 important for payload
                }}
              />
            </View>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddressModal(true)}
            activeOpacity={0.7}
          >
            <FloatingInput
              label="Complete Address"
              required
              maxLength={200}
              value={getFullAddress()}
              onChange={() => {}}
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>
          {/* <FloatingInput
            label="Complete Address"
            required
            value={form.address}
            onChange={(v) => updateField("address", v)}
          /> */}
          <Text style={styles.sectionTitle}>Your Profile Picture</Text>

          <ImageUploadButton
            label="Profile Pic"
            value={profileImage}
            onChange={setProfileImage}
          />
          {/* ---------------- HEALTH ---------------- */}
          <Text style={styles.sectionTitle}>Health And Disability</Text>

          <Text style={styles.label}>Are you Handicap?</Text>

          <SelectionItem
            label="Yes"
            type="radio"
            selected={isHandicap === "yes"}
            onPress={() => setIsHandicap("yes")}
          />
          <SelectionItem
            label="No"
            type="radio"
            selected={isHandicap === "no"}
            onPress={() => setIsHandicap("no")}
          />

          <Text style={styles.label}>Do you have Health Insurance</Text>

          <SelectionItem
            label="Yes"
            type="radio"
            selected={hasInsurance === "yes"}
            onPress={() => setHasInsurance("yes")}
          />
          <SelectionItem
            label="No"
            type="radio"
            selected={hasInsurance === "no"}
            onPress={() => setHasInsurance("no")}
          />
          {hasInsurance === "no" && (
            <SelectionItem
              label="Do you want health insurance?"
              type="checkbox"
              selected={isInsuranceRequired === 1}
              onPress={() =>
                setIsInsuranceRequired((prev) => (prev === 1 ? 0 : 1))
              }
            />
          )}
          {hasInsurance === "yes" && (
            <>
              <FloatingInput
                label="Company Name"
                maxLength={80}
                value={form.company}
                onChange={(v) => updateField("company", v)}
              />

              <FloatingInput
                label="Insurance Number"
                maxLength={30}
                value={form.insuranceNumber}
                onChange={(v) => updateField("insuranceNumber", v)}
              />
            </>
          )}

          {/* ---------------- DELIVERY TYPE ---------------- */}
          <Text style={styles.sectionTitle}>Select Delivery Type</Text>

          <SelectionItem
            label="Restaurant"
            selected={deliveryType.includes("restaurant")}
            onPress={() => toggleDeliveryType("restaurant")}
            disabled={deliveryType.includes("tiffin")}
          />

          <SelectionItem
            label="Home chef"
            selected={deliveryType.includes("homeChef")}
            onPress={() => toggleDeliveryType("homeChef")}
            disabled={deliveryType.includes("tiffin")}
          />

          <SelectionItem
            label="Tiffin services"
            selected={deliveryType.includes("tiffin")}
            onPress={() => toggleDeliveryType("tiffin")}
            disabled={
              deliveryType.includes("restaurant") ||
              deliveryType.includes("homeChef")
            }
          />

          {/* ---------------- WORKING DAYS ---------------- */}
          <Text style={styles.sectionTitle}>Working Days</Text>

          {!isTiffin && (
            <>
              <SelectionItem
                label="Morning Shift (6am - 11am)"
                selected={workingDay === "morning"}
                onPress={() => setWorkingDay("morning")}
              />

              <SelectionItem
                label="Afternoon Shift (11am - 4pm)"
                selected={workingDay === "afternoon"}
                onPress={() => setWorkingDay("afternoon")}
              />

              <SelectionItem
                label="Evening Shift (4pm - 7pm)"
                selected={workingDay === "evening"}
                onPress={() => setWorkingDay("evening")}
              />

              <SelectionItem
                label="Night Shift (7pm - 12am)"
                selected={workingDay === "night"}
                onPress={() => setWorkingDay("night")}
              />

              <SelectionItem
                label="Late Night (12am - 6am)"
                selected={workingDay === "lateNight"}
                onPress={() => setWorkingDay("lateNight")}
              />
            </>
          )}

          {/* TIFFIN SHIFTS */}
          {isTiffin && (
            <>
              <SelectionItem
                label="Pickup & Drop (7am - 2pm)"
                selected={workingDay === "pickupDropDay"}
                onPress={() => setWorkingDay("pickupDropDay")}
              />

              <SelectionItem
                label="Pickup & Drop (2pm - 9pm)"
                selected={workingDay === "pickupDropNight"}
                onPress={() => setWorkingDay("pickupDropNight")}
              />
            </>
          )}
          <View style={{ marginTop: 20 }}>
            <PrimaryButton
              fullWidth
              title="Save & Proceed"
              loading={loading}
              disabled={loading}
              onPress={handleSubmit}
            />
          </View>
        </ScrollView>
        <Modal visible={showCalendar} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            {/* 👇 CLICK OUTSIDE CLOSE */}
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setShowCalendar(false)}
            />

            {/* 👇 PREVENT CLOSE */}
            <View style={styles.bottomSheet}>
              <CustomCalendar
                mode="past"
                maxAge={MAX_DOB_AGE}
                selectedDate={selectedDate}
                onSelect={(date) => setSelectedDate(date)}
              />

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => {
                  if (!selectedDate) return;

                  updateField("dob", selectedDate);
                  updateField("age", String(calculateAge(selectedDate)));

                  setShowCalendar(false);
                }}
              >
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <AddressPickerModal
          visible={showAddressModal}
          onClose={() => setShowAddressModal(false)}
        />
      </BottomDrawer>
    </GradientScreen>
  );
};

export default PersonalDetailsForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  desc: {
    fontSize: fs(14),
    color: Colors.gray600,
  },
  sectionTitle: {
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 18,
    marginBottom: 8,
  },
  helper: {
    fontSize: fs(12),
    color: Colors.gray500,
    marginBottom: 10,
  },
  label: {
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
    marginTop: 10,
    marginBottom: 6,
    color: Colors.textDark,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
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
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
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
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end", // 🔥 important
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
    fontSize: fs(16),
  },
});
