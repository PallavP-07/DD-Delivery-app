import { View, StyleSheet } from "react-native";
import { AntDesign } from "@expo/vector-icons";

export default function TopProgressStepper({ total = 4, completed = 1 }) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, index) => {
        const isCompleted = index < completed;
        const isActive = index === completed;

        return (
          <View key={index} style={styles.stepWrapper}>
            {/* Left Line */}
            {index !== 0 && (
              <View
                style={[styles.line, isCompleted && styles.lineCompleted]}
              />
            )}

            {/* Step Circle */}
            <View
              style={[
                styles.circle,
                isCompleted && styles.circleCompleted,
                isActive && styles.circleActive,
              ]}
            >
              {isCompleted && (
                <AntDesign name="star" size={26} color="#ffd900ff" />
              )}
            </View>

            {/* Right Line */}
            {index !== total - 1 && (
              <View
                style={[
                  styles.line,
                  index < completed - 1 && styles.lineCompleted,
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginVertical: 20,
  },

  stepWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  line: {
    flex: 1,
    height: 3,
    backgroundColor: "#4fab36ff",
  },

  lineCompleted: {
    backgroundColor: "#4CAF50",
  },

  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#43b449ff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  circleCompleted: {
    backgroundColor: "transparent",
  },

  circleActive: {
    backgroundColor: "#DFF5E1",
    borderWidth: 2,
    borderColor: "#4CAF50",
  },
});
