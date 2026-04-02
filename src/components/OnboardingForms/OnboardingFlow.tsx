import { View, ScrollView, ActivityIndicator, Text } from "react-native";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

import { ONBOARDING_FLOW } from "@/config/onboarding.flow";
import TopProgressStepper from "../ui/TopProgressStepper";
import StepAccordion from "../ui/OnBoardStepFormAccordion";
import { useOnboardingStore } from "@/store/onboarding.store";
import { BACKEND_TO_UI_STEP_MAP } from "@/constants/onboardingStepMap";
import { Colors } from "@/theme";

/* ---------------- TYPES ---------------- */

type OnboardingFlowProps = {
  vendorId: number;
};

/* ---------------- COMPONENT ---------------- */

export default function OnboardingFlow({ vendorId }: OnboardingFlowProps) {
  /* ---------------- HOOKS (ALWAYS RUN) ---------------- */

  const router = useRouter();

  const { steps, onboardingCompleted, fetchOnboardStatus, statusLoading } =
    useOnboardingStore();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [prevCompletedIds, setPrevCompletedIds] = useState<string[]>([]);
  /* ---------------- RESOLVE FLOW SAFELY ---------------- */

  const flow = useMemo(() => {
    return ONBOARDING_FLOW[vendorId as keyof typeof ONBOARDING_FLOW] ?? null;
  }, [vendorId]);

  const totalSteps = flow?.steps.length ?? 0;

  /* ---------------- FETCH STATUS ---------------- */

  useEffect(() => {
    fetchOnboardStatus();
  }, []);

  const completedUiStepIds = useMemo(() => {
    if (!flow) return [];

    return steps
      .filter((s) => s.is_completed === 1)
      .map((s) => BACKEND_TO_UI_STEP_MAP[s.step_name])
      .filter(Boolean);
  }, [steps, flow]);

  useEffect(() => {
    if (!flow) return;

    const newlyCompleted = completedUiStepIds.filter(
      (id) => !prevCompletedIds.includes(id),
    );

    if (newlyCompleted.length === 0) return;

    newlyCompleted.forEach((uiStepId) => {
      const step = flow.steps.find((s) => s.id === uiStepId);
      if (!step || !step.points) return;

      // 🎉 SHOW TOAST ONLY HERE
      // Toast.show({
      //   type: "success",
      //   text1: `You earned ${step.points} points ⭐`,
      // });
    });

    setPrevCompletedIds(completedUiStepIds);
  }, [completedUiStepIds, flow]);

  /* ---------------- REDIRECT WHEN DONE ---------------- */

  useEffect(() => {
    if (!onboardingCompleted) return;
    const t = setTimeout(() => {
      router.replace("/verify-vendor" as any);
    }, 0);

    return () => clearTimeout(t);
  }, [onboardingCompleted]);

  /* ---------------- BACKEND COMPLETED ---------------- */

  const completedIndexes = useMemo(() => {
    if (!flow) return [];

    return flow.steps
      .map((step, index) =>
        completedUiStepIds.includes(step.id) ? index : null,
      )
      .filter((i): i is number => i !== null);
  }, [flow, completedUiStepIds]);

  /* ---------------- FIRST INCOMPLETE ---------------- */

  const firstIncompleteIndex = useMemo(() => {
    if (!flow) return null;

    const idx = flow.steps.findIndex(
      (step) => !completedUiStepIds.includes(step.id),
    );

    return idx === -1 ? null : idx;
  }, [flow, completedUiStepIds]);

  useEffect(() => {
    setActiveIndex(firstIncompleteIndex);
  }, [firstIncompleteIndex]);

  /* ---------------- STEP SUCCESS ---------------- */

  const handleSuccess = async (index: number) => {
    await fetchOnboardStatus();

    setActiveIndex((prev) => {
      const next = index + 1;
      return flow && next < flow.steps.length ? next : null;
    });
  };

  /* ---------------- GUARD UI ONLY ---------------- */

  if (!flow || (statusLoading && steps.length === 0)) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <View style={{ flex: 1 }}>
      {/* PROGRESS */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TopProgressStepper
          total={totalSteps}
          completed={completedIndexes.length}
        />
      </View>

      {/* STEPS */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {flow.steps.map((step, index) => {
          const isExpanded = activeIndex === index;
          const isCompleted = completedUiStepIds.includes(step.id);
          const Form = step.Form;

          return (
            <StepAccordion
              key={step.id}
              stepIndex={index}
              title={step.title}
              shortDisc={step.shortDisc}
              points={step.points}
              isActive={isExpanded}
              isCompleted={isCompleted}
              onPress={() => {
                if (isCompleted) {
                  Toast.show({
                    type: "success",
                    text1: "Step already completed",
                    text2: "You cannot edit this step again",
                  });
                  return;
                }
                setActiveIndex((prev) => (prev === index ? null : index));
              }}
            >
              <View
                style={{
                  display: isExpanded && !isCompleted ? "flex" : "none",
                }}
              >
                <Form onSuccess={() => handleSuccess(index)} />
              </View>

              <View
                style={{ display: isExpanded && isCompleted ? "flex" : "none" }}
              >
                <Text
                  style={{
                    color: Colors.gray600,
                    paddingVertical: 12,
                    textAlign: "center",
                    justifyContent:"center"
                  }}
                >
                  This step is already completed
                </Text>
              </View>
            </StepAccordion>
          );
        })}
      </ScrollView>
    </View>
  );
}
