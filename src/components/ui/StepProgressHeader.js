import { View, Text, Pressable, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { fs } from "../../utils/scale";

export default function StepProgressHeader({
  steps = [],
  progress = {},
  currentStepId,
  onStepPress,
}) {
  if (!steps.length) return null;

  return (
    <View
      style={{
        height: 90,              // 🔥 IMPORTANT
        borderBottomWidth: 1,
        borderColor: "#E5E7EB",
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          alignItems: "center",
        }}
      >
        {steps.map((step, index) => {
          const completed = progress?.[step.id]?.completed;
          const active = step.id === currentStepId;

          return (
            <View
              key={step.id}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <Pressable
                onPress={() => onStepPress?.(step.id)}
                style={{ alignItems: "center" }}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: completed
                      ? "#22c55e"
                      : active
                      ? "#ffffff"
                      : "#e5e7eb",
                    borderWidth: active ? 2 : 0,
                    borderColor: "#22c55e",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {completed ? (
                    <Feather name="check" size={16} color="#fff" />
                  ) : (
                    <Text>{index + 1}</Text>
                  )}
                </View>

                <Text
                  style={{
                    marginTop: 6,
                    fontSize: fs(12),
                    color: active ? "#111827" : "#6b7280",
                  }}
                >
                  {step.title}
                </Text>
              </Pressable>

              {index < steps.length - 1 && (
                <View
                  style={{
                    width: 28,
                    height: 2,
                    backgroundColor: completed ? "#22c55e" : "#e5e7eb",
                    marginHorizontal: 8,
                    marginTop: -14,
                  }}
                />
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
