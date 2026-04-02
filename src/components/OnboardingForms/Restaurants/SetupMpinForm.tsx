import { View, Text, StyleSheet } from "react-native";
import React, { useState } from "react";
import { OtpInput } from "@/components/common/OtpInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { Colors, fontStyle, Typography } from "@/theme";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";

const MPIN_LENGTH = 4;

type StepFormProps = {
  onSuccess: () => void;
};

const SetupMpinForm = ({ onSuccess }: StepFormProps) => {
  const [mpin, setMpin] = useState<string[]>(Array(MPIN_LENGTH).fill(""));
  const [confirmMpin, setConfirmMpin] = useState<string[]>(
    Array(MPIN_LENGTH).fill(""),
  );
  const [error, setError] = useState("");

  const { addVendorMpin, actionLoading } = useOnboardingStore();

  const isComplete = (pin: string[]) => pin.every((digit) => digit !== "");

  const handleSubmit = async () => {
    const mpinValue = mpin.join("");
    const confirmValue = confirmMpin.join("");

    if (mpinValue !== confirmValue) {
      setError("MPIN does not match");
      return;
    }

    try {
      setError("");
      const res = await addVendorMpin(Number(mpinValue));
      Toast.show({
        type: "success",
        text1: `${res?.message}`,
      });

      onSuccess();
    } catch (e) {
      setError("Failed to set MPIN. Try again.");
    }
  };

  const isButtonDisabled =
    !isComplete(mpin) ||
    !isComplete(confirmMpin) ||
    mpin.join("") !== confirmMpin.join("");

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Add MPIN</Text>
      <OtpInput value={mpin} onChange={setMpin} length={MPIN_LENGTH} />

      <Text style={styles.label}>Confirm MPIN</Text>
      <OtpInput
        value={confirmMpin}
        onChange={setConfirmMpin}
        length={MPIN_LENGTH}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <PrimaryButton
        title="Proceed"
        fullWidth
        loading={actionLoading}
        disabled={isButtonDisabled}
        onPress={handleSubmit}
      />
    </View>
  );
};

export default SetupMpinForm;

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
  error: {
    color: Colors.brandRed,
    fontSize: 12,
    marginTop: 4,
  },
});
