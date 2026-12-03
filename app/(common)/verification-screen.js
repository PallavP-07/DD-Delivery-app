import { View, Text, StyleSheet, Image } from "react-native";
import React, { useEffect } from "react";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { router } from "expo-router";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { fs } from "../../src/utils/scale";

const ApprovalScreen = ({ status = "UNDER_REVIEW" }) => {
  /* ---------------- AUTO REDIRECT AFTER APPROVAL ---------------- */
  useEffect(() => {
    if (status === "APPROVED") {
      const timer = setTimeout(() => {
        router.replace("/(tabs)/orders");
      }, 10000); // 10 sec

      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <GradientScreen>
      <View style={styles.container}>
        <View style={styles.card}>
          {/* LOGO */}
          <View style={styles.logoCircle}>
            <Image
              source={require("../../assets/png/app-logo.png")}
              style={styles.logo}
            />
          </View>

          {/* MESSAGE */}
          {status === "UNDER_REVIEW" ? (
            <Text style={styles.text}>
              You will be able to access your account once DearDabba team
              verifies your details
            </Text>
          ) : (
            <>
              <Text style={styles.success}>🎉 Approved!</Text>

              <Text style={styles.text}>
                Your account has been verified successfully.
              </Text>

              <Text style={styles.subText}>Redirecting to dashboard...</Text>
            </>
          )}
        </View>
      </View>
    </GradientScreen>
  );
};

export default ApprovalScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 30,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    elevation: 5,
  },

  logoCircle: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  text: {
    textAlign: "center",
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
    marginTop: 10,
  },

  success: {
    fontSize: fs(20),
    fontWeight: "bold",
    color: "#4CAF50",
  },

  subText: {
    marginTop: 10,
    fontSize: fs(12),
    color: "#666",
  },
});
