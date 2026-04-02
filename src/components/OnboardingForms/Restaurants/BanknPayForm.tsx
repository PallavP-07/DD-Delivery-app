import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { Colors, fontStyle } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { SelectionItem } from "@/components/common/selections";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Validators } from "@/utils/validator";
import Toast from "react-native-toast-message";

/* ---------------- TYPES ---------------- */
type PaymentPeriod = "daily" | "weekly" | "fortnightly" | "monthly";
type StepFormProps = {
  onSuccess: () => void;
};

/* ---------------- CONSTANTS ---------------- */
const PAYMENT_OPTIONS: {
  label: string;
  value: PaymentPeriod;
}[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Fortnightly", value: "fortnightly" },
  { label: "Monthly", value: "monthly" },
];

const BanknPayForm = ({ onSuccess }: StepFormProps) => {
  /* ---------------- BANK STATES ---------------- */
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");

  const [errors, setErrors] = useState<{
    name?: string;
    account?: string;
    ifsc?: string;
  }>({});

  const { addVendorPayment, actionLoading } = useOnboardingStore();

  /* ---------------- PAYMENT STATE ---------------- */
  const [paymentPeriod, setPaymentPeriod] = useState<PaymentPeriod>("daily");

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    const newErrors: typeof errors = {};

    const nameError = Validators.name(accountHolderName, "Account holder name");
    if (nameError) newErrors.name = nameError;

    const accError = Validators.accountNumber(accountNumber);
    if (accError) newErrors.account = accError;

    const ifscError = Validators.ifsc(ifscCode);
    if (ifscError) newErrors.ifsc = ifscError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const payload = {
      payment_type: "bank",
      payment_details: {
        account_holder_name: accountHolderName.trim(),
        account_number: accountNumber,
        ifsc_code: ifscCode.toUpperCase(),
        bank_name: "SBI",
      },
      payout_period: paymentPeriod,
    };

    try {
     const res = await addVendorPayment(payload);
         Toast.show({
            type: "success",
            text1:`${res?.message}`,
            text2: `You earned ${res?.starsEarned?.points} points ⭐`,
          });
      onSuccess();
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Failed to save payment details",
      );
    }
  };

  /* ---------------- RENDER ---------------- */
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* -------- BANK DETAILS -------- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Bank Details</Text>

        <FloatingInput
          label="Account holder name"
          value={accountHolderName}
          required
          error={errors.name}
          onChange={(v) => {
            setAccountHolderName(v);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
        />
        <Text style={styles.hintText}>
          Enter name exactly as per bank records
        </Text>

        <FloatingInput
          label="Account number"
          value={accountNumber}
          keyboardType="number-pad"
          required
          error={errors.account}
          onChange={(v) => {
            setAccountNumber(v);
            if (errors.account)
              setErrors((e) => ({ ...e, account: undefined }));
          }}
        />
        <Text style={styles.hintText}>
          Enter 9–18 digit bank account number
        </Text>

        <FloatingInput
          label="IFSC Code"
          value={ifscCode}
          autoCapitalize="characters"
          maxLength={11}
          required
          error={errors.ifsc}
          onChange={(v) => {
            setIfscCode(v.toUpperCase());
            if (errors.ifsc) setErrors((e) => ({ ...e, ifsc: undefined }));
          }}
        />
        <Text style={styles.hintText}>Format: SBIN0001234</Text>
      </View>

      {/* -------- PAYMENT SETUP -------- */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Select Your Time Period</Text>

        {PAYMENT_OPTIONS.map((item) => (
          <SelectionItem
            key={item.value}
            type="radio"
            label={item.label}
            selected={paymentPeriod === item.value}
            onPress={() => setPaymentPeriod(item.value)}
          />
        ))}
      </View>

      <Text style={styles.infoText}>
        Your payment will be credited by 11:59 PM
      </Text>

      {/* -------- SUBMIT -------- */}
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={handleSubmit}
      />
    </ScrollView>
  );
};

export default BanknPayForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 12,
  },
  hintText: {
    fontSize: 12,
    color: Colors.gray600,
    marginTop: 4,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    color: Colors.primary,
    textAlign: "center",
    marginVertical: 20,
  },
});
