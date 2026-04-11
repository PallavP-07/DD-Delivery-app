import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const diseaseOptions = ["diabetes", "cancer", "heart", "bp"];

export default function HealthInsuranceForm() {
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
        share_percentage: "",
        is_primary: prev.length === 0, // first default primary
      },
    ]);
  };

  const updateNominee = (index, key, value) => {
    const updated = [...nominees];
    updated[index][key] = value;
    setNominees(updated);
  };

  const createPayload = () => ({
    ...form,
    age: Number(form.age),
    has_surgery: form.has_surgery,
    is_handicapped: form.is_handicapped,
    has_pre_existing_disease: form.has_pre_existing_disease,
    diseases: form.diseases,
    nominees: nominees.map((n) => ({
      ...n,
      age: Number(n.age),
      share_percentage: Number(n.share_percentage),
      gender: n.gender?.value,
    })),
  });

  const handleSubmit = () => {
    const payload = createPayload();
    console.log("FINAL PAYLOAD", payload);
  };

  return (
    <GradientScreen>
      <CommonHeader title="Health Insurance" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <FloatingInput
            label="Full Name"
            value={form.full_name}
            onChange={(v) => updateField("full_name", v)}
          />
          <FloatingInput
            label="Mobile"
            value={form.mobile_number}
            onChange={(v) => updateField("mobile_number", v)}
          />
          <FloatingInput
            label="Pincode"
            value={form.pin_code}
            onChange={(v) => updateField("pin_code", v)}
          />
          <FloatingInput
            label="DOB"
            value={form.date_of_birth}
            onChange={(v) => updateField("date_of_birth", v)}
          />
          <FloatingInput
            label="Age"
            value={form.age}
            onChange={(v) => updateField("age", v)}
          />

          <CommonDropdown
            label="Gender"
            value={form.gender}
            options={genderOptions}
            onSelect={(item) => updateField("gender", item)}
          />

          <Text style={styles.section}>Surgery</Text>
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

          {form.has_surgery && (
            <FloatingInput
              label="Surgery Details"
              value={form.surgery_details}
              onChange={(v) => updateField("surgery_details", v)}
            />
          )}

          <Text style={styles.section}>Pre Existing Disease</Text>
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

          {form.has_pre_existing_disease && (
            <View>
              {diseaseOptions.map((d) => (
                <SelectionItem
                  key={d}
                  label={d}
                  type="checkbox"
                  selected={form.diseases.includes(d)}
                  onPress={() => toggleDisease(d)}
                />
              ))}
            </View>
          )}

          <Text style={styles.section}>Nominees</Text>

          {nominees.map((nominee, index) => (
            <View key={index} style={styles.card}>
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => {
                  const updated = nominees.filter((_, i) => i !== index);
                  setNominees(updated);
                }}
              >
                <Text style={{ color: "red" }}>Remove</Text>
              </TouchableOpacity>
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
                onChange={(v) => updateNominee(index, "mobile_number", v)}
              />

              <FloatingInput
                label="DOB"
                value={nominee.date_of_birth}
                onChange={(v) => updateNominee(index, "date_of_birth", v)}
              />

              <FloatingInput
                label="Age"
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
                label="Primary Nominee"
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

          <TouchableOpacity
            style={[styles.addBtn, nominees.length >= 2 && { opacity: 0.4 }]}
            onPress={addNominee}
            disabled={nominees.length >= 2}
          >
            <Text>
              {nominees.length >= 2 ? "Max 2 Nominees" : "Add Nominee"}
            </Text>
          </TouchableOpacity>

          <PrimaryButton fullWidth title="Submit" onPress={handleSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, marginBottom: 10 },
  section: { marginTop: 20, fontWeight: "600" },
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: "#fff",
    elevation: 2,
  },
  addBtn: { marginVertical: 15, alignItems: "center" },
});
