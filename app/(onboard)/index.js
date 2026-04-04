import React, { useState } from "react";
import { View, ScrollView, Text, TouchableOpacity } from "react-native";
import StepAccordion from "../../src/components/ui/OnBoardStepFormAccordion";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "../../src/theme";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
/* ---------------- MAIN SCREEN ---------------- */

export default function AccordionScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [completed, setCompleted] = useState([]);

  const steps = [
    {
      id: "step1",
      title: "Personal Information",
      shortDisc:
        "Add Basic details, Working Days & Health and Disability (Insurance Information)",
      screen: "/(onboard)/personal-details-form",
    },
    {
      id: "step2",
      title: "Documents verification",
      shortDisc: "Add Owner ID Proof",
      screen: "/(onboard)/documents-details-form",
    },
    {
      id: "step3",
      title: "Vehicle Details",
      shortDisc: "Add Vehicle Registration Number and many more.",
      screen: "/(onboard)/vehicle-details-form",
    },
    {
      id: "step4",
      title: "Bank & Payment Setup",
      shortDisc: "Account Holder Name & payment time period",
      screen: "/(onboard)/payment-details-form",
    },

    {
      id: "step5",
      title: "Emergency Details",
      shortDisc: "Location/ Owners details/ closing & oping hrs.",
      screen: "/(onboard)/emergency-contact-form",
    },
    {
      id: "step6",
      title: "DearDabba Delivery KIT",
      shortDisc: "Provider Name, Policy Number, and Coverage Details",
      screen: "/(onboard)/delivery-kit-form",
    },
  ];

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
            const isActive = activeIndex === index;
            const isCompleted = completed.includes(index);
            return (
              <StepAccordion
                key={step.id}
                stepIndex={index}
                title={step.title}
                shortDisc={step.shortDisc}
                isActive={isActive}
                isCompleted={isCompleted}
                onPress={() => {
                  if (isCompleted) return;

                  setActiveIndex((prev) => (prev === index ? null : index));
                }}
              >
                {/* 👉 PROCEED BUTTON */}
                <TouchableOpacity
                  onPress={() => {
                    router.push({
                      pathname: step.screen,
                      params: { stepIndex: index },
                    });
                  }}
                  style={{
                    backgroundColor: Colors.primary,
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    borderRadius: 8,
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexDirection: "row",
                  }}
                >
                  <Text
                    style={{
                      color: Colors.textLight,
                      textAlign: "center",
                      fontFamily: fontStyle.regular,
                      fontSize: Typography.body,
                    }}
                  >
                    Proceed
                  </Text>

                  <MaterialIcons
                    name="keyboard-arrow-right"
                    size={32}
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
