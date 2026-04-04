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
import { ENV } from "../../src/constants/env";
const PersonalDetailsForm = () => {
  /* ---------------- STATE ---------------- */
  const { addressData } = useAddressStore();
  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    whatsapp: "",
    email: "",
    dob: "",
    age: "",
    gender: "",
    address: "",
    company: "",
    insuranceNumber: "",
  });

  const [whatsappSame, setWhatsappSame] = useState(true);
  const [isHandicap, setIsHandicap] = useState("no");
  const [hasInsurance, setHasInsurance] = useState("yes");
  const [profileImage, setProfileImage] = useState(null);
  const [deliveryTypes, setDeliveryTypes] = useState({
    restaurant: false,
    tiffin: false,
    homeChef: false,
    catering: true,
  });
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [workingDays, setWorkingDays] = useState({
    morning: false,
    afternoon: false,
    evening: false,
    night: true,
    lateNight: false,
    pickup: false,
    pickupDrop: false,
  });

  /* ---------------- HANDLERS ---------------- */
  console.log(addressData);
  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleDelivery = (key) => {
    setDeliveryTypes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleWorkingDay = (key) => {
    setWorkingDays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* ---------------- UI ---------------- */
  useEffect(() => {
    console.log(ENV.MAP_API_KEY);
  }, []);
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
            value={form.fullName}
            onChange={(v) => updateField("fullName", v)}
          />

          <FloatingInput
            label="Mobile Number"
            required
            type="number"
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
              value={form.whatsapp}
              onChange={(v) => updateField("whatsapp", v)}
            />
          )}

          <FloatingInput
            label="Email Address"
            required
            type="email"
            value={form.email}
            onChange={(v) => updateField("email", v)}
          />

          <FloatingInput
            label="Date of Birth"
            value={form.dob}
            onChange={(v) => updateField("dob", v)}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <FloatingInput
                label="Age"
                value={form.age}
                onChange={(v) => updateField("age", v)}
              />
            </View>

            <View style={{ flex: 1, marginLeft: 8 }}>
              <FloatingInput
                label="Gender"
                value={form.gender}
                onChange={(v) => updateField("gender", v)}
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
              value={form.address}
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

          {hasInsurance === "yes" && (
            <>
              <FloatingInput
                label="Company Name"
                value={form.company}
                onChange={(v) => updateField("company", v)}
              />

              <FloatingInput
                label="Insurance Number"
                value={form.insuranceNumber}
                onChange={(v) => updateField("insuranceNumber", v)}
              />
            </>
          )}

          {/* ---------------- DELIVERY TYPE ---------------- */}
          <Text style={styles.sectionTitle}>Select Delivery Type</Text>

          <SelectionItem
            label="Restaurant"
            selected={deliveryTypes.restaurant}
            onPress={() => toggleDelivery("restaurant")}
          />
          <SelectionItem
            label="Tiffin services"
            selected={deliveryTypes.tiffin}
            onPress={() => toggleDelivery("tiffin")}
          />
          <SelectionItem
            label="Home chef"
            selected={deliveryTypes.homeChef}
            onPress={() => toggleDelivery("homeChef")}
          />
          <SelectionItem
            label="Small Catering"
            selected={deliveryTypes.catering}
            onPress={() => toggleDelivery("catering")}
          />

          {/* ---------------- WORKING DAYS ---------------- */}
          <Text style={styles.sectionTitle}>Working Days</Text>

          <SelectionItem
            label="Morning Shift (6am - 11am)"
            selected={workingDays.morning}
            onPress={() => toggleWorkingDay("morning")}
          />
          <SelectionItem
            label="Afternoon Shift (11am - 4pm)"
            selected={workingDays.afternoon}
            onPress={() => toggleWorkingDay("afternoon")}
          />
          <SelectionItem
            label="Evening Shift (4pm - 7pm)"
            selected={workingDays.evening}
            onPress={() => toggleWorkingDay("evening")}
          />
          <SelectionItem
            label="Night Shift (7pm - 12am)"
            selected={workingDays.night}
            onPress={() => toggleWorkingDay("night")}
          />
          <SelectionItem
            label="Late Night (12am - 6am)"
            selected={workingDays.lateNight}
            onPress={() => toggleWorkingDay("lateNight")}
          />
          <SelectionItem
            label="Pickup"
            selected={workingDays.pickup}
            onPress={() => toggleWorkingDay("pickup")}
          />
          <SelectionItem
            label="Pickup & Drop"
            selected={workingDays.pickupDrop}
            onPress={() => toggleWorkingDay("pickupDrop")}
          />
          <PrimaryButton fullWidth title="Save & Proceed" />
        </ScrollView>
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
    fontSize: 14,
    color: Colors.gray600,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 18,
    marginBottom: 8,
  },
  helper: {
    fontSize: 12,
    color: Colors.gray500,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
    marginTop: 10,
    marginBottom: 6,
    color: Colors.textDark,
  },
  row: {
    flexDirection: "row",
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
