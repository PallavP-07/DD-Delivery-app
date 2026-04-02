import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, LineHeight, Typography } from "@/theme";

type StepAccordionProps = {
  stepIndex: number;
  title: string;
  shortDisc?: string;
  points?: number;
  isActive: boolean;
  isCompleted: boolean;
  onPress: () => void;
  children?: React.ReactNode;
};

export default function StepAccordion({
  stepIndex,
  title,
  shortDisc,
  points,
  isActive,
  isCompleted,
  onPress,
  children,
}: StepAccordionProps) {
  return (
    <View style={[styles.wrapper, isActive && styles.wrapperActive]}>
      {/* HEADER */}
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={styles.row}>
          {/* STATUS DOT */}
          <View
            style={[
              styles.dot,
              isCompleted && styles.dotCompleted,
              isActive && !isCompleted && styles.dotActive,
            ]}
          >
            {isCompleted && (
              <Ionicons name="checkmark" size={16} color="#fff" />
            )}
          </View>

          {/* TEXT */}
          <View style={styles.textContainer}>
            <Text style={styles.stepText}>
              STEP {stepIndex + 1}{" "}
              {isCompleted && points && (
                <Text style={styles.points}>
                  ( Earned {points} / {50} points)
                </Text>
              )}
            </Text>

            <Text style={styles.title}>{title}</Text>

            {!isActive && shortDisc && (
              <Text style={styles.shortDesc}>{shortDisc}</Text>
            )}
          </View>

          {/* CHEVRON */}
          <View style={styles.chevronSlot}>
            {isActive ? (
              <Ionicons
                name="chevron-forward"
                size={24}
                color={Colors.textDark}
                style={{ transform: [{ rotate: "90deg" }] }}
              />
            ) : (
              <Ionicons
                name="chevron-forward"
                size={24}
                color={Colors.textDark}
              />
            )}
          </View>
        </View>
      </Pressable>

      {/* BODY */}
      {isActive && (
        <View style={styles.body}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.bodyContent}
            nestedScrollEnabled
          >
            {children}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  wrapperActive: {
    flex: 1,
  },
  header: {
    padding: 14,
  },
  pressed: {
    opacity: 0.9,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  dot: {
    height: 24,
    width: 24,
    borderRadius: 12,
    backgroundColor: Colors.gray300,
    alignItems: "center",
    justifyContent: "center",
  },
  dotActive: {
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.lightBackground,
  },
  dotCompleted: {
    backgroundColor: Colors.primary,
  },
  textContainer: {
    flex: 1,
  },
  stepText: {
    fontSize: 14,
    textTransform: "uppercase",
    color: Colors.gray600,
    marginBottom: 4,
  },
  title: {
    fontFamily: fontStyle.medium,
    fontSize: Typography.h2,
    lineHeight: LineHeight.relaxed,
    color: Colors.textDark,
  },
  shortDesc: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
  },
  points: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },
  chevronSlot: {
    width: 18,
    alignItems: "flex-end",
  },
  body: {
    marginTop: 10,
    padding: 16,
    backgroundColor: Colors.textLight,
    borderRadius: 20,
    flex: 1,
  },
  bodyContent: {
    paddingBottom: 24,
  },
});
