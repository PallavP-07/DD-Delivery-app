import { useRef } from "react";
import { FloatingInput } from "../../src/components/common/FloatingInput";
import { OtpInput } from "../../src/components/common/OtpInput";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import BottomDrawer from "../../src/components/ui/BottomDrawer";
import { useField } from "../../src/hooks/useFields";
import { useAuthStore } from "../../src/store/authStore";
import { Colors, fontStyle, Typography } from "../../src/theme";
import fcmTokenStorage from "../../src/utils/fcmTokenStorage";
import { maskPhone } from "../../src/utils/maskPhoneNumber";
import { Validators } from "../../src/utils/validator";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  useWindowDimensions,
} from "react-native";
import Toast from "react-native-toast-message";
const OTP_TIMER = 60;
const { height } = Dimensions.get("window");
const OtpBasedLoginForm = ({ step, setStep }) => {
  const { t } = useTranslation();
  const phone = useField();
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [timer, setTimer] = useState(OTP_TIMER);
  const [canResend, setCanResend] = useState(false);
  const [token, setToken] = useState(null);
  const currentScreen = useAuthStore((s) => s.currentScreen);
  const { sendOtp, authLoading, verifyOtp } = useAuthStore();

  const isPhoneValid = phone.value.length === 10;
  const isOtpComplete = otp.every((d) => d !== "");

  /* ---------------- LOAD FCM TOKEN ---------------- */
  // useEffect(() => {
  //   const loadToken = async () => {
  //     const t = await fcmTokenStorage.getToken();
  //     setToken(t);
  //   };
  //   loadToken();
  // }, []);
  useEffect(() => {
    if (currentScreen) {
      router.replace("/"); // 🔥 go to root
    }
  }, [currentScreen]);
  /* ---------------- SEND OTP ---------------- */
  const handleSendOTP = async () => {
    const isValid = phone.validate(Validators.mobile);
    if (!isValid) return;

    try {
      console.log(phone.value);
      await sendOtp(phone.value);

      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: `OTP sent to ${maskPhone(phone.value)}`,
      });

      setStep("OTP");
      startOtpTimer();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to send OTP",
        text2: "Please try again",
      });
    }
  };

  /* ---------------- VERIFY OTP ---------------- */
  const handleVerifyOtp = async () => {
    if (!isOtpComplete) return;

    try {
      await verifyOtp({
        mobile_number: phone.value,
        otp: otp.join(""),
        sessionId: "sdhdh",
        fcm_token: token || "",
        isRegistered: true,
      });

      Toast.show({
        type: "success",
        text1: "Login Successful",
      });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Invalid OTP",
      });
    }
  };

  /* ---------------- TIMER (FIXED) ---------------- */
  useEffect(() => {
    if (step !== "OTP") return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  const startOtpTimer = () => {
    setTimer(OTP_TIMER);
    setCanResend(false);
  };

  /* ---------------- RESEND ---------------- */
  const handleResendOtp = async () => {
    if (!canResend) return;

    try {
      await sendOtp(phone.value);
      setOtp(Array(6).fill(""));
      startOtpTimer();

      Toast.show({
        type: "info",
        text1: "OTP Resent",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Resend Failed",
      });
    }
  };

  return (
    <View style={styles.loginWrapper}>
      <Text style={styles.title}>{t("get_started")}</Text>

      {step === "PHONE" && (
        <>
          <Text style={styles.subtitle}>{t("enter_mobile_continue")}</Text>

          <FloatingInput
            label={t("phone_number")}
            keyboardType="phone-pad"
            value={phone.value}
            maxLength={10}
            error={phone.error || undefined}
            onChange={(text) => {
              phone.setValue(text);
              if (phone.error) phone.setError(null);
            }}
            onSubmitEditing={handleSendOTP}
            required
          />

          <PrimaryButton
            title={t("continue")}
            fullWidth
            loading={authLoading}
            disabled={!isPhoneValid}
            onPress={handleSendOTP}
          />
        </>
      )}

      {step === "OTP" && (
        <>
          <Text style={styles.subtitle}>
            {t("enter_otp_sent", { phone: maskPhone(phone.value) })}
          </Text>

          <OtpInput length={6} value={otp} onChange={setOtp} />

          <Text style={styles.resendText}>
            {canResend ? (
              <Text onPress={handleResendOtp} style={styles.resendBtn}>
                {t("resend_otp")}
              </Text>
            ) : (
              `Resend in ${timer}s`
            )}
          </Text>

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title={t("verify")}
              fullWidth
              loading={authLoading}
              disabled={!isOtpComplete || authLoading}
              onPress={handleVerifyOtp}
            />

            <PrimaryButton
              title={t("change_number")}
              fullWidth
              onPress={() => setStep("PHONE")}
            />
          </View>
        </>
      )}
    </View>
  );
};
const Index = () => {
  const { t } = useTranslation();
  const [step, setStep] = useState("PHONE");

  const { height } = useWindowDimensions();

  const animatedHeight = useRef(new Animated.Value(height * 0.4)).current;

  // 🔥 Base height per step
  const getBaseHeight = () => {
    if (step === "PHONE") return height * 0.4;
    if (step === "OTP") return height * 0.5;
    return height * 0.4;
  };

  // ✅ Animate when step changes
  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: getBaseHeight(),
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [step, height]);

  // ✅ Keyboard handling (FIXED)
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => {
      Animated.timing(animatedHeight, {
        toValue:
          step === "OTP"
            ? height * 0.6 // 🔥 bigger for OTP
            : height * 0.5, // 🔥 smaller for phone
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      Animated.timing(animatedHeight, {
        toValue: getBaseHeight(), // 🔥 go back to step height
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [step, height]);

  return (
    <GradientScreen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* 🔝 HEADER */}
        <View style={{ flex: 1 }}>
          <View style={styles.header}>
            <Image
              source={require("../../assets/png/logo.webp")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* 🔽 BOTTOM CARD */}
        <Animated.View
          style={[
            styles.bottomCard,
            {
              height: animatedHeight,
            },
          ]}
        >
          <ScrollView
            contentContainerStyle={{
              paddingBottom: 40, // 🔥 prevents hidden content
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <OtpBasedLoginForm step={step} setStep={setStep} />

            <Text style={styles.bottomText}>
              {t("agree_terms")}
              <TouchableOpacity
                onPress={() => router.push("/(auth)/termCondition")}
              >
                <Text style={styles.termCondi}>{t("terms_conditions")}</Text>
              </TouchableOpacity>
            </Text>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </GradientScreen>
  );
};

export default Index;
const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: Math.min(width * 0.8, 400),
    height: Math.min(width * 0.8, 400),
  },
  buttonGroup: {
    marginTop: 20,
    gap: 12,
    width: "100%",
  },

  bottomCard: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: Colors.card,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },

  scrollContent: {
    paddingBottom: 20,
  },

  drawerContent: {
    flex: 1, // 🔑 VERY IMPORTANT
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  /* Form */
  loginWrapper: {
    width: "100%", // instead of flex:1
    alignItems: "center",
  },

  title: {
    fontSize: Typography.h1,
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
    textTransform: "capitalize",
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.gray600,
    marginTop: 6,
    fontFamily: fontStyle.semiBold,
  },

  /* Terms */
  bottomText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
    textAlign: "center",
    textTransform: "capitalize",
  },

  termCondi: {
    color: Colors.primary,
    textDecorationLine: "underline",
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.body,
    paddingVertical: 10,
  },
  resendText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.brandRed,
    fontFamily: fontStyle.medium,
  },

  resendBtn: {
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },
});
