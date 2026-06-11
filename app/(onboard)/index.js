import React, { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Text, TouchableOpacity } from "react-native";
import StepAccordion from "../../src/components/ui/OnBoardStepFormAccordion";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "../../src/theme";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useAuthStore } from "../../src/store/authStore";
import { useFocusEffect } from "@react-navigation/native";

export default function AccordionScreen() {
  const [activeIndex, setActiveIndex] = useState(null);

  const onboardingSteps = useAuthStore((s) => s.onboardingSteps);
  const nextStep = useAuthStore((s) => s.appStatus?.onboarding?.next_step);
  const refresh = useAuthStore((s) => s.refreshAppStatus);

  const steps = [
    {
      id: "basic_info",
      title: "Personal Information",
      shortDisc: "Add Basic details...",
      screen: "/(onboard)/personal-details-form",
    },
    {
      id: "document_verification",
      title: "Documents verification",
      shortDisc: "Add Owner ID Proof",
      screen: "/(onboard)/documents-details-form",
    },
    {
      id: "vehicle_info",
      title: "Vehicle Details",
      shortDisc: "Add Vehicle Registration...",
      screen: "/(onboard)/vehicle-details-form",
    },
    {
      id: "bank_and_payment",
      title: "Bank & Payment Setup",
      shortDisc: "Account Holder Name...",
      screen: "/(onboard)/payment-details-form",
    },
    {
      id: "emergency_details",
      title: "Emergency Details",
      shortDisc: "Emergency contact info",
      screen: "/(onboard)/emergency-contact-form",
    },
    {
      id: "delivery_kit",
      title: "Delivery KIT",
      shortDisc: "Uniform details",
      screen: "/(onboard)/delivery-kit-form",
    },
  ];

  /* ---------------- AUTO OPEN NEXT STEP ---------------- */
  useEffect(() => {
    if (!onboardingSteps || Object.keys(onboardingSteps).length === 0) return;

    let found = false;

    for (let i = 0; i < steps.length; i++) {
      if (!onboardingSteps[steps[i].id]?.completed) {
        setActiveIndex(i);
        found = true;
        break;
      }
    }

    // if all completed → collapse
    if (!found) {
    setActiveIndex(null);

    // small delay (optional but safer)
    setTimeout(() => {
      router.replace("/(common)/verification-screen"); // 👈 change to your home route
    }, 300);
  }
  }, [onboardingSteps]);

  /* ---------------- REFRESH ON SCREEN FOCUS ---------------- */
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, []),
  );

  return (
    <GradientScreen>
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            padding: 20,
            marginTop: 20,
          }}
        >
          {steps.map((step, index) => {
            const stepData = onboardingSteps?.[step.id] || {};

            const isActive = activeIndex === index;
            const isCompleted = stepData?.completed || false;

            return (
              <StepAccordion
                key={step.id}
                stepIndex={index}
                title={step.title}
                shortDisc={step.shortDisc}
                isActive={isActive}
                isCompleted={isCompleted}
                points={stepData?.stars}
                onPress={() => {
                  if (isCompleted) return;

                  setActiveIndex((prev) => (prev === index ? null : index));
                }}
              >
                <TouchableOpacity
                  disabled={isCompleted}
                  onPress={() => {
                    if (isCompleted) return;
                    router.push({
                      pathname: step.screen,
                      params: { stepIndex: index },
                    });
                  }}
                  style={{
                    backgroundColor: Colors.primary,
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 8,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    opacity: isCompleted ? 0.5 : 1,
                  }}
                >
                  <Text style={{ color: Colors.textLight }}>
                    {isCompleted ? "Completed" : "Proceed"}
                  </Text>

                  <MaterialIcons
                    name="keyboard-arrow-right"
                    size={28}
                    color={Colors.textLight}
                  />
                </TouchableOpacity>
              </StepAccordion>
            );
          })}
        </ScrollView>
      </View>
    </GradientScreen>
  );
}
