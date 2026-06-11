import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useAgentStore } from "../../src/store/agentStore";
import CustomCalendar from "../../src/components/common/CustomCalendar";
import dayjs from "dayjs";
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import InsuranceSummary from "../../src/components/common/InsuranceSummery";
import { router } from "expo-router";
const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const diseaseOptions = ["diabetes", "cancer", "heart", "bp"];

export default function HealthInsuranceForm() {
  const { addInsurance, getProfile, profile } = useAgentStore();
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [activeNomineeIndex, setActiveNomineeIndex] = useState(null);
  const [form, setForm] = useState({
    full_name: "",
    mobile_number: "",
    pin_code: "",
    date_of_birth: "",
    age: "",
    gender: null,
    has_surgery: false,
    surgery_details: "",
    is_handicapped: false,
    has_pre_existing_disease: false,
    diseases: [],
  });

  const [nominees, setNominees] = useState([]);
  const insurance = profile?.health_insurance;
  const isFilled = profile?.is_health_insurance_filled === 1;
  /* ================= PREFILL ================= */

  useEffect(() => {
    if (!profile) return;

    setForm((prev) => ({
      ...prev,
      full_name: profile?.personal_info?.full_name || "",
      mobile_number: profile?.mobile_number || "",
      pin_code: profile?.address?.pin_code || "",
      date_of_birth: profile?.personal_info?.DOB?.split("T")[0] || "",
      age: profile?.personal_info?.age?.toString() || "",
      gender: genderOptions.find(
        (g) =>
          g.value.toLowerCase() ===
          profile?.personal_info?.gender?.toLowerCase(),
      ),
    }));
  }, [profile]);

  /* ================= HELPERS ================= */

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleDisease = (disease) => {
    setForm((prev) => {
      const exists = prev.diseases.includes(disease);
      return {
        ...prev,
        diseases: exists
          ? prev.diseases.filter((d) => d !== disease)
          : [...prev.diseases, disease],
      };
    });
  };

  const addNominee = () => {
    if (nominees.length >= 2) return;

    setNominees((prev) => [
      ...prev,
      {
        full_name: "",
        relation: "",
        mobile_number: "",
        date_of_birth: "",
        age: "",
        gender: null,
        is_primary: prev.length === 0, // auto first primary
      },
    ]);
  };

  const updateNominee = (index, key, value) => {
    const updated = [...nominees];
    updated[index][key] = value;
    setNominees(updated);
  };

  /* ================= VALIDATION ================= */

  const isValidPhone = (phone) => /^[0-9]{10}$/.test(phone);
  const isOnlyText = (text) => /^[A-Za-z ]+$/.test(text);

  const validate = () => {
    if (!isValidPhone(form.mobile_number)) {
      Alert.alert("Error", "Mobile must be 10 digits");
      return false;
    }

    if (form.has_surgery && !form.surgery_details) {
      Alert.alert("Error", "Enter surgery details");
      return false;
    }

    if (form.has_pre_existing_disease && form.diseases.length === 0) {
      Alert.alert("Error", "Select at least one disease");
      return false;
    }

    if (nominees.length === 0) {
      Alert.alert("Error", "Add at least one nominee");
      return false;
    }

    for (let i = 0; i < nominees.length; i++) {
      const n = nominees[i];

      if (!n.full_name || !isOnlyText(n.full_name)) {
        Alert.alert("Error", "Invalid nominee name");
        return false;
      }

      if (!n.relation) {
        Alert.alert("Error", "Enter relation");
        return false;
      }

      if (!isValidPhone(n.mobile_number)) {
        Alert.alert("Error", "Nominee mobile must be 10 digits");
        return false;
      }

      if (!n.date_of_birth) {
        Alert.alert("Error", "Enter nominee DOB");
        return false;
      }

      if (!n.age || isNaN(n.age)) {
        Alert.alert("Error", "Enter valid nominee age");
        return false;
      }

      if (!n.gender) {
        Alert.alert("Error", "Select nominee gender");
        return false;
      }
    }

    const primaryCount = nominees.filter((n) => n.is_primary).length;

    if (primaryCount !== 1) {
      Alert.alert("Error", "Select one primary nominee");
      return false;
    }

    return true;
  };

  /* ================= PAYLOAD ================= */

  const createPayload = () => ({
    full_name: form.full_name,
    mobile_number: form.mobile_number,
    pin_code: form.pin_code,
    date_of_birth: form.date_of_birth,
    age: Number(form.age),
    gender: form.gender?.value,

    has_surgery: form.has_surgery,
    surgery_details: form.has_surgery ? form.surgery_details : null,

    is_handicapped: form.is_handicapped,
    has_pre_existing_disease: form.has_pre_existing_disease,
    diseases: form.diseases,

    nominees: nominees.map((n) => ({
      ...n,
      age: Number(n.age),
      gender: n.gender?.value,
    })),
  });

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    try {
      if (!validate()) return;

      const payload = createPayload();
      console.log(payload);
      await addInsurance(payload);
      await getProfile();

      Alert.alert("Success", "Insurance submitted successfully");
    } catch (e) {
      console.log(e);
    }
  };

  /* ================= UI ================= */

  return (
    <GradientScreen>
      <CommonHeader
        title="Health Insurance"
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      {isFilled && insurance ? (
        <InsuranceSummary data={insurance} />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={styles.container}
            contentContainerStyle={{ paddingBottom: 80 }}
          >
            {/* 🔒 PERSONAL INFO */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>
                <MaterialIcons name="person" size={18} color="#2E7D32" />{" "}
                Personal Details
              </Text>
              <Text style={styles.sectionSub}>
                Auto-filled from your profile
              </Text>

              <FloatingInput
                label="Full Name"
                value={form.full_name}
                editable={false}
              />
              <FloatingInput
                label="Mobile"
                value={form.mobile_number}
                editable={false}
              />
              <FloatingInput
                label="Pincode"
                value={form.pin_code}
                editable={false}
              />
              <FloatingInput
                label="DOB"
                value={form.date_of_birth}
                editable={false}
              />
              <FloatingInput label="Age" value={form.age} editable={false} />

              <CommonDropdown
                label="Gender"
                value={form.gender}
                options={genderOptions}
                disabled
              />
            </View>

            {/* 🏥 HEALTH */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>
                <FontAwesome5 name="heartbeat" size={16} color="#2E7D32" />{" "}
                Health Details
              </Text>

              <Text style={styles.label}>Surgery</Text>
              <View style={styles.row}>
                <SelectionItem
                  label="Yes"
                  selected={form.has_surgery}
                  onPress={() => updateField("has_surgery", true)}
                />
                <SelectionItem
                  label="No"
                  selected={!form.has_surgery}
                  onPress={() => updateField("has_surgery", false)}
                />
              </View>

              {form.has_surgery && (
                <FloatingInput
                  label="Surgery Details"
                  value={form.surgery_details}
                  onChange={(v) => updateField("surgery_details", v)}
                />
              )}

              <Text style={styles.label}>Pre-existing Disease</Text>
              <View style={styles.row}>
                <SelectionItem
                  label="Yes"
                  selected={form.has_pre_existing_disease}
                  onPress={() => updateField("has_pre_existing_disease", true)}
                />
                <SelectionItem
                  label="No"
                  selected={!form.has_pre_existing_disease}
                  onPress={() => updateField("has_pre_existing_disease", false)}
                />
              </View>

              {form.has_pre_existing_disease &&
                diseaseOptions.map((d) => (
                  <SelectionItem
                    key={d}
                    label={d}
                    type="checkbox"
                    selected={form.diseases.includes(d)}
                    onPress={() => toggleDisease(d)}
                  />
                ))}
            </View>

            {/* 👨‍👩‍👧 NOMINEES */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>
                <Ionicons name="people" size={18} color="#2E7D32" />{" "}
                Beneficiaries
              </Text>

              {nominees.map((nominee, index) => (
                <View key={index} style={styles.nomineeCard}>
                  {/* HEADER */}
                  <View style={styles.nomineeHeader}>
                    <Text style={styles.nomineeTitle}>
                      Beneficiary {index + 1}
                    </Text>

                    {nominee.is_primary && (
                      <Text style={styles.primaryBadge}>Primary</Text>
                    )}
                  </View>

                  <FloatingInput
                    label="Full Name"
                    value={nominee.full_name}
                    onChange={(v) => updateNominee(index, "full_name", v)}
                  />

                  <FloatingInput
                    label="Relation"
                    value={nominee.relation}
                    onChange={(v) => updateNominee(index, "relation", v)}
                  />

                  <FloatingInput
                    label="Mobile"
                    value={nominee.mobile_number}
                    keyboardType="numeric"
                    maxLength={10}
                    onChange={(v) =>
                      updateNominee(
                        index,
                        "mobile_number",
                        v.replace(/[^0-9]/g, ""),
                      )
                    }
                  />

                  <TouchableOpacity
                    onPress={() => {
                      setActiveNomineeIndex(index);
                      setShowDobPicker(true);
                    }}
                  >
                    <FloatingInput
                      label="DOB"
                      value={nominee.date_of_birth}
                      editable={false}
                      pointerEvents="none"
                    />
                  </TouchableOpacity>

                  <FloatingInput
                    label="Age"
                    keyboardType="numeric"
                    maxLength={3}
                    value={nominee.age}
                    onChange={(v) => updateNominee(index, "age", v)}
                  />

                  <CommonDropdown
                    label="Gender"
                    value={nominee.gender}
                    options={genderOptions}
                    onSelect={(item) => updateNominee(index, "gender", item)}
                  />

                  <SelectionItem
                    label="Primary Beneficiary"
                    type="checkbox"
                    selected={nominee.is_primary}
                    onPress={() => {
                      const updated = nominees.map((n, i) => ({
                        ...n,
                        is_primary: i === index,
                      }));
                      setNominees(updated);
                    }}
                  />
                </View>
              ))}

              {/* ADD BUTTON */}
              <TouchableOpacity
                style={[
                  styles.addBtn,
                  nominees.length >= 2 && { opacity: 0.4 },
                ]}
                onPress={addNominee}
                disabled={nominees.length >= 2}
              >
                <Text style={styles.addBtnText}>+ Add Beneficiary</Text>
              </TouchableOpacity>
            </View>

            <PrimaryButton fullWidth title="Submit" onPress={handleSubmit} />
          </ScrollView>
          {showDobPicker && (
            <CustomCalendar
              mode="past"
              selectedDate={
                activeNomineeIndex !== null
                  ? nominees[activeNomineeIndex]?.date_of_birth
                  : null
              }
              onSelect={(date) => {
                if (activeNomineeIndex !== null) {
                  updateNominee(activeNomineeIndex, "date_of_birth", date);

                  // 🔥 auto calculate age
                  const age = dayjs().diff(dayjs(date), "year");
                  updateNominee(activeNomineeIndex, "age", age.toString());
                }

                setShowDobPicker(false);
              }}
            />
          )}
        </KeyboardAvoidingView>
      )}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },

  sectionCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    color: "#111",
  },

  sectionSub: {
    fontSize: 12,
    color: "#777",
    marginBottom: 10,
  },

  label: {
    marginTop: 10,
    marginBottom: 6,
    fontWeight: "600",
    color: "#444",
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  nomineeCard: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
  },

  nomineeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  nomineeTitle: {
    fontWeight: "700",
    fontSize: 14,
  },

  primaryBadge: {
    fontSize: 10,
    color: "#fff",
    backgroundColor: "#22C55E",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },

  addBtn: {
    marginTop: 15,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
  },

  addBtnText: {
    color: "#2E7D32",
    fontWeight: "600",
  },
});
