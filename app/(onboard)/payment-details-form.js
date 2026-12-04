import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";

import { router } from "expo-router";
import { Colors, fontStyle, Typography } from "../../src/theme";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";

import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import { fs } from "../../src/utils/scale";

/* ---------------- TYPES ---------------- */

/* ---------------- COMPONENT ---------------- */

const PaymentForm = () => {
  /* ---------------- FORM STATE ---------------- */

  const [form, setForm] = useState({
    account_name: "",
    account_number: "",
    ifsc: "",
    payout_cycle: "weekly",
  });

  /* ---------------- VERIFICATION STATE ---------------- */

  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const [verificationData, setVerificationData] = useState(null);

  const [pendingPayload, setPendingPayload] = useState(null);

  /* ---------------- SUBMISSION GUARD ---------------- */

  const isSubmitting = useRef(false);

  /* ---------------- STORE ---------------- */

  const { submitBankDetails, loading } = useOnboardingStore();

  /* ---------------- FORM UPDATE ---------------- */

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /* ---------------- VALIDATION ---------------- */

  const validateForm = () => {
    if (!form.account_name || form.account_name.trim().length < 3) {
      return "Account holder name must be at least 3 characters";
    }

    if (!/^\d{9,18}$/.test(form.account_number)) {
      return "Account number must be 9–18 digits";
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.toUpperCase())) {
      return "Invalid IFSC code (e.g. SBIN0001234)";
    }

    return null;
  };

  /* ---------------- FIRST API CALL ---------------- */

  const handleSubmit = async () => {
    if (isSubmitting.current) return;

    const error = validateForm();

    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
      return;
    }

    const payload = {
      payment_type: "bank",
      payment_details: {
        account_holder_name: form.account_name.trim(),
        account_number: form.account_number.trim(),
        ifsc_code: form.ifsc.trim().toUpperCase(),
        bank_name: "", // Replace with actual bank name if available
      },
      payout_period: form.payout_cycle,
    };
    isSubmitting.current = true;

    try {
      console.log("Submitting bank details:", payload);
      const res = await submitBankDetails(payload);
      console.log("Bank details response:", res);

      if (res?.success && res?.requires_confirmation) {
        setPendingPayload(payload);
        setVerificationData(res);
        setShowVerificationModal(true);
        return;
      }

      if (res?.success) {
        Toast.show({
          type: "success",
          text1: res.message || "Bank details saved successfully",
        });

        router.back();
        return;
      }

      throw new Error(res?.message || "Bank verification failed");
    } catch (e) {
      Toast.show({
        type: "error",
        text1:
          e?.response?.data?.message ||
          e?.message ||
          "Failed to verify bank details",
      });
    } finally {
      isSubmitting.current = false;
    }
  };

  /* ---------------- SECOND API CALL ---------------- */

  const handleConfirmPayment = async () => {
    if (!pendingPayload || isSubmitting.current) return;

    isSubmitting.current = true;

    try {
      const confirmPayload = {
        ...pendingPayload,
        confirm: "true",
      };

      const res = await submitBankDetails(confirmPayload);

      if (!res?.success) {
        throw new Error(res?.message || "Payment setup confirmation failed");
      }

      setShowVerificationModal(false);
      setVerificationData(null);
      setPendingPayload(null);

      Toast.show({
        type: "success",
        text1: res.message || "Bank details saved successfully",
        text2: `You earned ${res?.starsEarned?.points ?? 0} points ⭐`,
      });

      router.back();
    } catch (e) {
      Toast.show({
        type: "error",
        text1:
          e?.response?.data?.message ||
          e?.message ||
          "Failed to confirm bank details",
      });
    } finally {
      isSubmitting.current = false;
    }
  };

  /* ---------------- EDIT BANK DETAILS ---------------- */

  const handleEditDetails = () => {
    if (isSubmitting.current) return;

    setShowVerificationModal(false);
    setVerificationData(null);
    setPendingPayload(null);
  };

  /* ---------------- RENDER ---------------- */

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle="Bank & Payment Setup">
        <View style={{ padding: 10 }}>
          {/* HEADER */}

          <Text style={styles.subText}>
            DearDabba to Delivery partner Payment Setup
          </Text>

          {/* ACCOUNT NAME */}

          <Text style={styles.sectionTitle}>Bank Account Holder Name</Text>

          <FloatingInput
            label="Account holder name"
            required
            maxLength={80}
            hint="Enter the name exactly as it appears on the bank account."
            value={form.account_name}
            onChange={(v) => updateField("account_name", v)}
          />

          {/* ACCOUNT NUMBER */}

          <FloatingInput
            label="Account Number"
            required
            maxLength={18}
            keyboardType="number-pad"
            hint="Enter 9 to 18 digits without spaces."
            value={form.account_number}
            onChange={(v) =>
              updateField("account_number", v.replace(/[^0-9]/g, ""))
            }
          />

          {/* IFSC */}

          <FloatingInput
            label="IFSC Code"
            required
            value={form.ifsc}
            autoCapitalize="characters"
            maxLength={11}
            hint="Enter the 11-character IFSC code."
            onChange={(v) => updateField("ifsc", v.toUpperCase())}
          />

          {/* PAYOUT PERIOD */}

          <Text style={styles.sectionTitle}>Select Your Time–Period</Text>

          {["weekly", "fortnightly", "monthly"].map((item) => (
            <SelectionItem
              key={item}
              label={item.charAt(0).toUpperCase() + item.slice(1)}
              type="radio"
              selected={form.payout_cycle === item}
              onPress={() => updateField("payout_cycle", item)}
            />
          ))}

          {/* INFO */}

          <Text style={styles.infoText}>
            Your payment will be processed by 11:59 PM
          </Text>

          {/* SAVE BUTTON */}

          <TouchableOpacity
            style={[
              styles.button,
              (loading || isSubmitting.current) && styles.disabledButton,
            ]}
            disabled={loading || isSubmitting.current}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>
              {loading ? "Verifying..." : "Save & Proceed"}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomDrawer>

      {/* =====================================
          BANK VERIFICATION MODAL
      ===================================== */}

      <Modal
        visible={showVerificationModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={handleEditDetails}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* HEADER */}

            <View style={styles.modalHeader}>
              <View style={styles.successIcon}>
                <Text style={styles.successIconText}>✓</Text>
              </View>

              <Text style={styles.modalTitle}>Verify Bank Details</Text>

              <Text style={styles.modalSubtitle}>
                {verificationData?.message ||
                  "Please review your verified bank details."}
              </Text>
            </View>

            {/* VERIFIED DETAILS */}

            <View style={styles.verifiedCard}>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedBadgeText}>
                  ✓ Verification Details
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account Holder</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.verified_name ||
                    verificationData?.verified_details?.account_holder_name ||
                    "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account Number</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.account_number || "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>IFSC Code</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.ifsc || "--"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Bank Name</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.verified_details?.bank_name || "--"}
                </Text>
              </View>

              <View style={[styles.detailRow, styles.lastDetailRow]}>
                <Text style={styles.detailLabel}>Payout Period</Text>

                <Text style={styles.detailValue}>
                  {verificationData?.payout_period || form.payout_cycle}
                </Text>
              </View>
            </View>

            {/* CONFIRM NOTE */}

            <Text style={styles.confirmNote}>
              Please make sure all details are correct. Once confirmed, these
              details will be used for your rider payouts.
            </Text>

            {/* CONFIRM BUTTON */}

            <TouchableOpacity
              style={[
                styles.button,
                (loading || isSubmitting.current) && styles.disabledButton,
              ]}
              disabled={loading || isSubmitting.current}
              onPress={handleConfirmPayment}
            >
              <Text style={styles.buttonText}>
                {loading ? "Confirming..." : "Confirm & Continue"}
              </Text>
            </TouchableOpacity>

            {/* EDIT BUTTON */}

            <Pressable
              style={styles.editButton}
              disabled={loading || isSubmitting.current}
              onPress={handleEditDetails}
            >
              <Text style={styles.editButtonText}>Edit Bank Details</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GradientScreen>
  );
};

export default PaymentForm;

/* =====================================
   STYLES
===================================== */

const styles = StyleSheet.create({
  subText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  sectionTitle: {
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginTop: 16,
    marginBottom: 6,
  },

  infoText: {
    fontSize: fs(13),
    color: Colors.primary,
    marginTop: 16,
    textAlign: "center",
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

  disabledButton: {
    opacity: 0.6,
  },

  /* MODAL */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalContainer: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },

  modalHeader: {
    alignItems: "center",
    marginBottom: 20,
  },

  successIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E6F5EC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  successIconText: {
    fontSize: fs(26),
    color: "#16834A",
    fontWeight: "700",
  },

  modalTitle: {
    fontSize: fs(20),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 8,
  },

  modalSubtitle: {
    fontSize: fs(13),
    color: Colors.gray600,
    textAlign: "center",
    lineHeight: 20,
  },

  verifiedCard: {
    backgroundColor: "#F8FAF9",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E5EEE8",
  },

  verifiedBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E6F5EC",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },

  verifiedBadgeText: {
    fontSize: fs(11),
    color: "#16834A",
    fontWeight: "600",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EAEFEC",
    gap: 10,
  },

  lastDetailRow: {
    borderBottomWidth: 0,
  },

  detailLabel: {
    fontSize: fs(12),
    color: Colors.gray600,
    flex: 1,
  },

  detailValue: {
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    flex: 1,
    textAlign: "right",
  },

  confirmNote: {
    fontSize: fs(12),
    color: Colors.gray600,
    lineHeight: 19,
    marginTop: 16,
    marginBottom: 18,
    textAlign: "center",
  },

  editButton: {
    paddingVertical: 14,
    alignItems: "center",
  },

  editButtonText: {
    color: Colors.primary,
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },
});
