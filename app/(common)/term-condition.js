import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { Colors, fontStyle, Typography } from "../../src/theme";

import { authApi } from "../../src/api/auth.api";
import { useAuthStore } from "../../src/store/authStore";

const TermCondition = () => {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const user = useAuthStore((s) => s.user);
  const refresh = useAuthStore((s) => s.refreshAppStatus);

  /* ---------------- HANDLE SUBMIT ---------------- */
  const handleProceed = async () => {
    if (!accepted || loading) return;

    try {
      setLoading(true);

      await authApi.acceptTerms({
        agent_id: user?.id,
        terms_accepted: true,
      });
      await refresh();
      router.replace("/");
    } catch (e) {
      console.log(e);
      Toast.show({
        type: "error",
        text1: "Failed to accept terms. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Terms & Conditions" />

      <View style={styles.container}>
        {/* CONTENT */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.text}>
            <Text style={styles.sectionTitle}>1. Introduction{"\n"}</Text>
            Welcome to our platform. By joining, you agree to these terms.
            {"\n\n"}
            <Text style={styles.sectionTitle}>2. Eligibility{"\n"}</Text>
            Must be 18+, valid license required.
            {"\n\n"}
            <Text style={styles.sectionTitle}>3. Responsibilities{"\n"}</Text>
            Deliver orders safely and professionally.
            {"\n\n"}
            <Text style={styles.sectionTitle}>4. Payment{"\n"}</Text>
            Payments are processed periodically.
            {"\n\n"}
            <Text style={styles.sectionTitle}>5. Conduct{"\n"}</Text>
            No misuse or fraud.
          </Text>
        </ScrollView>

        {/* CHECKBOX */}
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAccepted((prev) => !prev)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={accepted ? "checkbox" : "square-outline"}
            size={22}
            color={accepted ? Colors.primary : Colors.gray600}
          />
          <Text style={styles.checkboxText}>
            I agree to the Terms & Conditions
          </Text>
        </TouchableOpacity>

        {/* BUTTON */}
        <PrimaryButton
          title="Proceed"
          fullWidth
          disabled={!accepted || loading}
          loading={loading}
          onPress={handleProceed}
        />
      </View>
    </GradientScreen>
  );
};

export default TermCondition;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },

  headerTitle: {
    textAlign: "center",
    fontSize: Typography.h2,
    fontFamily: fontStyle.bold,
    color: Colors.textLight,
    marginBottom: 12,
  },

  scrollContent: {
    paddingBottom: 24,
  },

  draft: {
    textAlign: "center",
    fontSize: Typography.h3,
    fontFamily: fontStyle.bold,
    color: Colors.textLight,
    marginBottom: 16,
  },

  sectionTitle: {
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  text: {
    fontSize: Typography.small,
    color: Colors.textDark,
    lineHeight: 22,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
    gap: 8,
  },

  checkboxText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
});
