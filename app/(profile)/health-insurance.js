import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import dayjs from "dayjs";
import { router } from "expo-router";
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useAgentStore } from "../../src/store/agentStore";
import CustomCalendar from "../../src/components/common/CustomCalendar";
import InsuranceSummary from "../../src/components/common/InsuranceSummery";
import { fs } from "../../src/utils/scale";

const COLORS = {
  primary: "#216C4A",
  primaryDark: "#174F37",
  primarySoft: "#EAF7F0",
  primaryLight: "#F4FBF7",
  text: "#111827",
  textSoft: "#6B7280",
  textMuted: "#9CA3AF",
  border: "#E5E7EB",
  borderSoft: "#EEF2F7",
  error: "#DC2626",
  errorSoft: "#FEF2F2",
  white: "#FFFFFF",
  card: "#FFFFFF",
  mutedBg: "#F8FAFC",
  badge: "#16A34A",
  warning: "#B45309",
  shadow: "rgba(15, 23, 42, 0.06)",
};

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const relationOptions = [
  { label: "Father", value: "father" },
  { label: "Mother", value: "mother" },
  { label: "Wife", value: "wife" },
  { label: "Husband", value: "husband" },
  { label: "Son", value: "son" },
  { label: "Daughter", value: "daughter" },
  { label: "Brother", value: "brother" },
  { label: "Sister", value: "sister" },
  { label: "Grandfather", value: "grandfather" },
  { label: "Grandmother", value: "grandmother" },
  { label: "Guardian", value: "guardian" },
  { label: "Other", value: "other" },
];

const diseaseOptions = [
  { label: "Diabetes", value: "diabetes" },
  { label: "Cancer", value: "cancer" },
  { label: "Heart Disease", value: "heart" },
  { label: "Blood Pressure", value: "bp" },
];

const MAX_NOMINEES = 2;

const emptyForm = {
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
};

const createNominee = (isPrimary = false) => ({
  full_name: "",
  relation: null,
  mobile_number: "",
  date_of_birth: "",
  age: "",
  gender: null,
  is_primary: isPrimary,
});

const calculateAge = (date) => {
  if (!date || !dayjs(date).isValid()) return "";
  const years = dayjs().diff(dayjs(date), "year");
  return years >= 0 ? String(years) : "";
};

const isValidPhone = (phone) => /^[0-9]{10}$/.test((phone || "").trim());
const isOnlyText = (text) => /^[A-Za-z ]+$/.test((text || "").trim());
const isValidPincode = (value) => /^[0-9]{6}$/.test((value || "").trim());

export default function HealthInsuranceForm() {
  const { addInsurance, getProfile, profile } = useAgentStore();
  const { width } = useWindowDimensions();

  const compact = width < 380;

  const [showDobPicker, setShowDobPicker] = useState(false);
  const [activeNomineeIndex, setActiveNomineeIndex] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [nominees, setNominees] = useState([]);
  const [errors, setErrors] = useState({
    form: {},
    nominees: [],
  });

  const insurance = profile?.health_insurance;
  const isFilled = profile?.is_health_insurance_filled === 1;

  useEffect(() => {
    if (!profile) return;

    setForm((prev) => ({
      ...prev,
      full_name: profile?.personal_info?.full_name || "",
      mobile_number: profile?.mobile_number || "",
      pin_code: profile?.address?.pin_code || "",
      date_of_birth: profile?.personal_info?.DOB?.split("T")[0] || "",
      age: profile?.personal_info?.age?.toString() || "",
      gender:
        genderOptions.find(
          (g) =>
            g.value.toLowerCase() ===
            profile?.personal_info?.gender?.toLowerCase(),
        ) || null,
    }));
  }, [profile]);

  const canAddNominee = nominees.length < MAX_NOMINEES;

  const clearFieldError = (scope, key, nomineeIndex = null) => {
    setErrors((prev) => {
      if (scope === "form") {
        return {
          ...prev,
          form: {
            ...prev.form,
            [key]: "",
          },
        };
      }

      if (scope === "nominee" && nomineeIndex !== null) {
        const nomineeErrors = [...prev.nominees];
        nomineeErrors[nomineeIndex] = {
          ...(nomineeErrors[nomineeIndex] || {}),
          [key]: "",
        };
        return {
          ...prev,
          nominees: nomineeErrors,
        };
      }

      return prev;
    });
  };

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      if (key === "has_surgery" && !value) {
        next.surgery_details = "";
      }

      if (key === "has_pre_existing_disease" && !value) {
        next.diseases = [];
      }

      return next;
    });

    clearFieldError("form", key);

    if (key === "has_surgery") {
      clearFieldError("form", "surgery_details");
    }

    if (key === "has_pre_existing_disease") {
      clearFieldError("form", "diseases");
    }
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
    clearFieldError("form", "diseases");
  };

  const addNominee = () => {
    if (!canAddNominee) return;

    setNominees((prev) => [...prev, createNominee(prev.length === 0)]);
    setErrors((prev) => ({
      ...prev,
      nominees: [...prev.nominees, {}],
    }));
  };

  const removeNominee = (index) => {
    const updatedNominees = nominees.filter((_, i) => i !== index);

    const normalized = updatedNominees.map((nominee, i) => ({
      ...nominee,
      is_primary: updatedNominees.length === 1 ? true : nominee.is_primary,
    }));

    if (normalized.length > 1 && !normalized.some((n) => n.is_primary)) {
      normalized[0].is_primary = true;
    }

    setNominees(normalized);
    setErrors((prev) => ({
      ...prev,
      nominees: prev.nominees.filter((_, i) => i !== index),
    }));
  };

  const updateNominee = (index, key, value) => {
    setNominees((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [key]: value,
      };
      return updated;
    });

    clearFieldError("nominee", key, index);
  };

  const setPrimaryNominee = (index) => {
    setNominees((prev) =>
      prev.map((nominee, i) => ({
        ...nominee,
        is_primary: i === index,
      })),
    );
    clearFieldError("form", "primary_nominee");
  };

  const validateForm = () => {
    const nextFormErrors = {};
    const nextNomineeErrors = nominees.map(() => ({}));

    if (!form.full_name.trim() || !isOnlyText(form.full_name)) {
      nextFormErrors.full_name = "Enter a valid full name.";
    }

    if (!isValidPhone(form.mobile_number)) {
      nextFormErrors.mobile_number = "Mobile number must be 10 digits.";
    }

    if (!isValidPincode(form.pin_code)) {
      nextFormErrors.pin_code = "Pincode must be 6 digits.";
    }

    if (!form.date_of_birth) {
      nextFormErrors.date_of_birth = "Date of birth is required.";
    }

    if (!form.age || Number.isNaN(Number(form.age)) || Number(form.age) <= 0) {
      nextFormErrors.age = "Valid age is required.";
    }

    if (!form.gender) {
      nextFormErrors.gender = "Please select gender.";
    }

    if (form.has_surgery && !form.surgery_details.trim()) {
      nextFormErrors.surgery_details = "Please enter surgery details.";
    }

    if (form.has_pre_existing_disease && form.diseases.length === 0) {
      nextFormErrors.diseases = "Select at least one disease.";
    }

    if (nominees.length === 0) {
      nextFormErrors.nominees = "Add at least one beneficiary.";
    }

    const usedMobiles = new Set();

    nominees.forEach((nominee, index) => {
      if (!nominee.full_name.trim() || !isOnlyText(nominee.full_name)) {
        nextNomineeErrors[index].full_name = "Enter a valid full name.";
      }

      if (!nominee.relation) {
        nextNomineeErrors[index].relation = "Please select relation.";
      }

      if (!isValidPhone(nominee.mobile_number)) {
        nextNomineeErrors[index].mobile_number =
          "Mobile number must be 10 digits.";
      }

      if (
        nominee.mobile_number &&
        form.mobile_number &&
        nominee.mobile_number.trim() === form.mobile_number.trim()
      ) {
        nextNomineeErrors[index].mobile_number =
          "Beneficiary mobile cannot be same as your mobile.";
      }

      if (usedMobiles.has(nominee.mobile_number.trim())) {
        nextNomineeErrors[index].mobile_number =
          "Duplicate beneficiary mobile number is not allowed.";
      }

      if (nominee.mobile_number.trim()) {
        usedMobiles.add(nominee.mobile_number.trim());
      }

      if (!nominee.date_of_birth) {
        nextNomineeErrors[index].date_of_birth = "Date of birth is required.";
      }

      if (
        !nominee.age ||
        Number.isNaN(Number(nominee.age)) ||
        Number(nominee.age) <= 0
      ) {
        nextNomineeErrors[index].age = "Valid age is required.";
      }

      if (
        nominee.date_of_birth &&
        nominee.age &&
        calculateAge(nominee.date_of_birth) !== String(nominee.age)
      ) {
        nextNomineeErrors[index].age = "Age should match selected DOB.";
      }

      if (!nominee.gender) {
        nextNomineeErrors[index].gender = "Please select gender.";
      }
    });

    const primaryCount = nominees.filter((n) => n.is_primary).length;
    if (nominees.length > 0 && primaryCount !== 1) {
      nextFormErrors.primary_nominee =
        "Please select exactly one primary beneficiary.";
    }

    setErrors({
      form: nextFormErrors,
      nominees: nextNomineeErrors,
    });

    const hasFormErrors = Object.keys(nextFormErrors).length > 0;
    const hasNomineeErrors = nextNomineeErrors.some(
      (item) => Object.keys(item).length > 0,
    );

    if (hasFormErrors || hasNomineeErrors) {
      Alert.alert("Incomplete form", "Please fix the highlighted fields.");
      return false;
    }

    return true;
  };

  const createPayload = () => ({
    full_name: form.full_name.trim(),
    mobile_number: form.mobile_number.trim(),
    pin_code: form.pin_code.trim(),
    date_of_birth: form.date_of_birth,
    age: Number(form.age),
    gender: form.gender?.value,
    has_surgery: form.has_surgery,
    surgery_details: form.has_surgery ? form.surgery_details.trim() : null,
    is_handicapped: form.is_handicapped,
    has_pre_existing_disease: form.has_pre_existing_disease,
    diseases: form.has_pre_existing_disease ? form.diseases : [],
    nominees: nominees.map((nominee) => ({
      ...nominee,
      full_name: nominee.full_name.trim(),
      relation: nominee.relation?.value,
      mobile_number: nominee.mobile_number.trim(),
      age: Number(nominee.age),
      gender: nominee.gender?.value,
    })),
  });

  const handleSubmit = async () => {
    try {
      if (!validateForm()) return;

      setSubmitting(true);

      const payload = createPayload();
      await addInsurance(payload);
      await getProfile();

      Alert.alert("Success", "Insurance submitted successfully");
    } catch (error) {
      console.log("INSURANCE SUBMIT ERROR", error);
      Alert.alert(
        "Submission failed",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong while submitting insurance.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const summaryStats = useMemo(
    () => [
      {
        label: "Beneficiaries",
        value: `${nominees.length}/${MAX_NOMINEES}`,
        icon: "people-outline",
      },
      {
        label: "Diseases",
        value: `${form.diseases.length}`,
        icon: "medkit-outline",
      },
      {
        label: "Primary",
        value:
          nominees.findIndex((n) => n.is_primary) >= 0
            ? `#${nominees.findIndex((n) => n.is_primary) + 1}`
            : "-",
        icon: "shield-checkmark-outline",
      },
    ],
    [form.diseases.length, nominees],
  );

  const renderError = (message) =>
    !!message ? <Text style={styles.errorText}>{message}</Text> : null;

  return (
    <GradientScreen>
      <CommonHeader
        title="Health Insurance"
        onBackPress={() => router.back()}
      />

      {isFilled && insurance ? (
        <InsuranceSummary data={insurance} />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
          style={styles.flex}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />
              <View style={styles.heroHeader}>
                <View style={styles.heroTitleWrap}>
                  <Text style={styles.heroEyebrow}>Secure coverage</Text>
                  <Text style={styles.heroTitle}>
                    Complete your insurance form
                  </Text>
                  <Text style={styles.heroSubtitle}>
                    Review profile details, add medical history, and assign
                    beneficiaries with one primary contact.
                  </Text>
                </View>

                <View style={styles.heroIconWrap}>
                  <Ionicons
                    name="shield-checkmark"
                    size={compact ? 26 : 30}
                    color={COLORS.primary}
                  />
                </View>
              </View>

              <View style={styles.statsRow}>
                {summaryStats.map((item) => (
                  <View key={item.label} style={styles.statCard}>
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={COLORS.primary}
                    />
                    <Text style={styles.statValue}>{item.value}</Text>
                    <Text style={styles.statLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.titleRow}>
                <Text style={styles.sectionTitle}>
                  <MaterialIcons
                    name="person"
                    size={18}
                    color={COLORS.primary}
                  />{" "}
                  Personal Details
                </Text>
                <View style={styles.lockBadge}>
                  <Ionicons
                    name="lock-closed"
                    size={12}
                    color={COLORS.primary}
                  />
                  <Text style={styles.lockBadgeText}>Profile linked</Text>
                </View>
              </View>

              <Text style={styles.sectionSub}>
                These details are auto-filled from your profile and are not
                editable.
              </Text>

              <FloatingInput
                label="Full Name"
                value={form.full_name}
                editable={false}
              />
              {renderError(errors.form.full_name)}

              <FloatingInput
                label="Mobile"
                value={form.mobile_number}
                editable={false}
              />
              {renderError(errors.form.mobile_number)}

              <FloatingInput
                label="Pincode"
                value={form.pin_code}
                editable={false}
              />
              {renderError(errors.form.pin_code)}

              <FloatingInput
                label="DOB"
                value={form.date_of_birth}
                editable={false}
              />
              {renderError(errors.form.date_of_birth)}

              <FloatingInput label="Age" value={form.age} editable={false} />
              {renderError(errors.form.age)}

              <CommonDropdown
                label="Gender"
                value={form.gender}
                options={genderOptions}
                disabled
              />
              {renderError(errors.form.gender)}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>
                <FontAwesome5
                  name="heartbeat"
                  size={16}
                  color={COLORS.primary}
                />{" "}
                Health Details
              </Text>
              <Text style={styles.sectionSub}>
                Add medical history carefully for accurate policy processing.
              </Text>

              <Text style={styles.label}>Have you had any surgery?</Text>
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
                <>
                  <FloatingInput
                    label="Surgery Details"
                    value={form.surgery_details}
                    onChange={(v) => updateField("surgery_details", v)}
                  />
                  {renderError(errors.form.surgery_details)}
                </>
              )}

              <Text style={styles.label}>Any pre-existing disease?</Text>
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

              {form.has_pre_existing_disease && (
                <View style={styles.diseaseWrap}>
                  {diseaseOptions.map((disease) => (
                    <SelectionItem
                      key={disease.value}
                      label={disease.label}
                      type="checkbox"
                      selected={form.diseases.includes(disease.value)}
                      onPress={() => toggleDisease(disease.value)}
                    />
                  ))}
                </View>
              )}
              {renderError(errors.form.diseases)}

              <Text style={styles.label}>Any physical disability?</Text>
              <View style={styles.row}>
                <SelectionItem
                  label="Yes"
                  selected={form.is_handicapped}
                  onPress={() => updateField("is_handicapped", true)}
                />
                <SelectionItem
                  label="No"
                  selected={!form.is_handicapped}
                  onPress={() => updateField("is_handicapped", false)}
                />
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.nomineeSectionHeader}>
                <View style={styles.nomineeHeaderContent}>
                  <Text style={styles.sectionTitle}>
                    <Ionicons name="people" size={18} color={COLORS.primary} />{" "}
                    Beneficiaries
                  </Text>
                  <Text style={styles.sectionSub}>
                    Add up to {MAX_NOMINEES} beneficiaries and mark one as
                    primary.
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.addBtn,
                    !canAddNominee && styles.addBtnDisabled,
                  ]}
                  onPress={addNominee}
                  disabled={!canAddNominee}
                  activeOpacity={0.85}
                >
                  <Ionicons name="add" size={16} color={COLORS.primary} />
                  <Text style={styles.addBtnText}>Add</Text>
                </TouchableOpacity>
              </View>

              {renderError(errors.form.nominees)}
              {renderError(errors.form.primary_nominee)}

              {nominees.length === 0 ? (
                <View style={styles.emptyNomineeState}>
                  <View style={styles.emptyIconWrap}>
                    <Ionicons
                      name="people-circle-outline"
                      size={42}
                      color={COLORS.textSoft}
                    />
                  </View>
                  <Text style={styles.emptyNomineeTitle}>
                    No beneficiaries added
                  </Text>
                  <Text style={styles.emptyNomineeText}>
                    Add at least one beneficiary before submitting the form.
                  </Text>
                </View>
              ) : (
                nominees.map((nominee, index) => (
                  <View key={index} style={styles.nomineeCard}>
                    <View style={styles.nomineeTopAccent} />

                    <View style={styles.nomineeHeader}>
                      <View>
                        <Text style={styles.nomineeTitle}>
                          Beneficiary {index + 1}
                        </Text>
                        <Text style={styles.nomineeSubtitle}>
                          Personal and contact details
                        </Text>
                      </View>

                      <View style={styles.nomineeHeaderRight}>
                        {nominee.is_primary && (
                          <Text style={styles.primaryBadge}>Primary</Text>
                        )}
                        <TouchableOpacity
                          onPress={() => removeNominee(index)}
                          style={styles.removeBtn}
                          activeOpacity={0.85}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color={COLORS.error}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <FloatingInput
                      label="Full Name"
                      value={nominee.full_name}
                      onChange={(v) =>
                        updateNominee(
                          index,
                          "full_name",
                          v.replace(/[^A-Za-z ]/g, ""),
                        )
                      }
                    />
                    {renderError(errors.nominees[index]?.full_name)}

                    <CommonDropdown
                      label="Relation"
                      value={nominee.relation}
                      options={relationOptions}
                      onSelect={(item) =>
                        updateNominee(index, "relation", item)
                      }
                    />
                    {renderError(errors.nominees[index]?.relation)}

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
                    {renderError(errors.nominees[index]?.mobile_number)}

                    <TouchableOpacity
                      onPress={() => {
                        setActiveNomineeIndex(index);
                        setShowDobPicker(true);
                      }}
                      activeOpacity={0.85}
                    >
                      <FloatingInput
                        label="DOB"
                        value={nominee.date_of_birth}
                        editable={false}
                        pointerEvents="none"
                      />
                    </TouchableOpacity>
                    {renderError(errors.nominees[index]?.date_of_birth)}

                    <FloatingInput
                      label="Age"
                      keyboardType="numeric"
                      maxLength={3}
                      value={nominee.age}
                      editable={false}
                    />
                    {renderError(errors.nominees[index]?.age)}

                    <CommonDropdown
                      label="Gender"
                      value={nominee.gender}
                      options={genderOptions}
                      onSelect={(item) => updateNominee(index, "gender", item)}
                    />
                    {renderError(errors.nominees[index]?.gender)}

                    <View style={styles.primaryRow}>
                      <SelectionItem
                        label="Primary Beneficiary"
                        type="checkbox"
                        selected={nominee.is_primary}
                        onPress={() => setPrimaryNominee(index)}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>

            <View style={styles.footerSpacing}>
              <PrimaryButton
                fullWidth
                title={submitting ? "Submitting..." : "Submit"}
                onPress={handleSubmit}
                disabled={submitting}
              />

              {submitting && (
                <View style={styles.submitLoader}>
                  <ActivityIndicator color={COLORS.primary} />
                  <Text style={styles.submitLoaderText}>
                    Submitting your insurance details...
                  </Text>
                </View>
              )}
            </View>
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
                  updateNominee(activeNomineeIndex, "age", calculateAge(date));
                }
                setShowDobPicker(false);
                setActiveNomineeIndex(null);
              }}
              onClose={() => {
                setShowDobPicker(false);
                setActiveNomineeIndex(null);
              }}
            />
          )}
        </KeyboardAvoidingView>
      )}
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 96,
  },

  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E7F1EB",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },

  heroGlow: {
    position: "absolute",
    right: -28,
    top: -28,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E9F8EF",
  },

  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },

  heroTitleWrap: {
    flex: 1,
  },

  heroEyebrow: {
    fontSize: fs(11),
    fontWeight: "800",
    color: COLORS.primary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  heroTitle: {
    marginTop: 6,
    fontSize: fs(20),
    fontWeight: "800",
    color: COLORS.text,
  },

  heroSubtitle: {
    marginTop: 8,
    fontSize: fs(13),
    lineHeight: 20,
    color: COLORS.textSoft,
  },

  heroIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D7EEDF",
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2F2E7",
  },

  statValue: {
    marginTop: 6,
    fontSize: fs(15),
    fontWeight: "800",
    color: COLORS.text,
  },

  statLabel: {
    marginTop: 4,
    fontSize: fs(11),
    fontWeight: "700",
    color: COLORS.textSoft,
    textAlign: "center",
  },

  sectionCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 2,
  },

  sectionTitle: {
    fontSize: fs(16),
    fontWeight: "800",
    color: COLORS.text,
    flexShrink: 1,
  },

  sectionSub: {
    fontSize: fs(12),
    color: COLORS.textSoft,
    marginBottom: 12,
    lineHeight: 18,
  },

  lockBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },

  lockBadgeText: {
    color: COLORS.primaryDark,
    fontSize: fs(10),
    fontWeight: "800",
  },

  label: {
    marginTop: 10,
    marginBottom: 8,
    fontWeight: "700",
    color: "#374151",
    fontSize: fs(13),
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  diseaseWrap: {
    marginTop: 8,
    gap: 8,
  },

  nomineeSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 8,
  },

  nomineeHeaderContent: {
    flex: 1,
  },

  nomineeCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: COLORS.mutedBg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    overflow: "hidden",
  },

  nomineeTopAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    right: 0,
    height: 4,
    backgroundColor: "#DCEFE3",
  },

  nomineeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
    marginTop: 4,
  },

  nomineeHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  nomineeTitle: {
    fontWeight: "800",
    fontSize: fs(15),
    color: COLORS.text,
  },

  nomineeSubtitle: {
    marginTop: 2,
    fontSize: fs(11),
    color: COLORS.textSoft,
  },

  primaryBadge: {
    fontSize: fs(10),
    color: COLORS.white,
    backgroundColor: COLORS.badge,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    fontWeight: "800",
    overflow: "hidden",
  },

  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.errorSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  addBtn: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 76,
  },

  addBtnDisabled: {
    opacity: 0.5,
  },

  addBtnText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: fs(13),
  },

  emptyNomineeState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
    paddingHorizontal: 16,
    backgroundColor: COLORS.mutedBg,
    borderRadius: 18,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },

  emptyIconWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#EEF5F1",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyNomineeTitle: {
    marginTop: 12,
    fontSize: fs(15),
    fontWeight: "800",
    color: COLORS.text,
  },

  emptyNomineeText: {
    marginTop: 6,
    fontSize: fs(12),
    color: COLORS.textSoft,
    textAlign: "center",
    lineHeight: 18,
  },

  primaryRow: {
    marginTop: 6,
  },

  errorText: {
    marginTop: 4,
    marginBottom: 6,
    color: COLORS.error,
    fontSize: fs(12),
    fontWeight: "700",
  },

  footerSpacing: {
    paddingTop: 4,
  },

  submitLoader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },

  submitLoaderText: {
    color: COLORS.textSoft,
    fontSize: fs(12),
    fontWeight: "600",
  },
});
