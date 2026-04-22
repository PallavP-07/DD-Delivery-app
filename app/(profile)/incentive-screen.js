import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";

const currentDeliveries = 18;

const incentives = [
  { id: 1, target: 10, reward: 100 },
  { id: 2, target: 20, reward: 250 },
  { id: 3, target: 30, reward: 400 },
];

const IncentiveScreen = () => {
  return (
  <GradientScreen>
    <CommonHeader title={"Incentives"}/>
      <ScrollView style={styles.container}>
      {/* 🔥 HERO CARD */}
      <LinearGradient
        colors={["#16A34A", "#22C55E"]}
        style={styles.heroCard}
      >
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.heroTitle}>Today’s Incentives</Text>
            <Text style={styles.heroSub}>
              Complete deliveries & earn bonus 💸
            </Text>
          </View>
          <Ionicons name="gift" size={34} color="#fff" />
        </View>

        <Text style={styles.bigNumber}>{currentDeliveries}</Text>
        <Text style={styles.smallText}>Deliveries Completed</Text>
      </LinearGradient>

      {/* 🎯 ACTIVE GOALS */}
      <Text style={styles.sectionTitle}>Your Goals</Text>

      {incentives.map((item) => {
        const progress = Math.min(
          (currentDeliveries / item.target) * 100,
          100
        );

        const isCompleted = currentDeliveries >= item.target;
        const isLocked = currentDeliveries < item.target / 2;

        return (
          <View
            key={item.id}
            style={[
              styles.goalCard,
              isCompleted && styles.completedCard,
            ]}
          >
            {/* TOP */}
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Ionicons
                  name={
                    isCompleted
                      ? "checkmark-circle"
                      : isLocked
                      ? "lock-closed"
                      : "flame"
                  }
                  size={20}
                  color={
                    isCompleted
                      ? "#22C55E"
                      : isLocked
                      ? "#9CA3AF"
                      : "#F97316"
                  }
                />
                <Text style={styles.goalText}>
                  {item.target} Deliveries
                </Text>
              </View>

              <Text style={styles.reward}>₹{item.reward}</Text>
            </View>

            {/* PROGRESS */}
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor: isCompleted
                      ? "#22C55E"
                      : "#F97316",
                  },
                ]}
              />
            </View>

            {/* STATUS TEXT */}
            <Text style={styles.progressText}>
              {isCompleted
                ? "Completed 🎉"
                : `${currentDeliveries}/${item.target} deliveries`}
            </Text>
          </View>
        );
      })}

      {/* 🎉 ACHIEVED */}
      <Text style={styles.sectionTitle}>Rewards Earned</Text>

      {incentives
        .filter((i) => currentDeliveries >= i.target)
        .map((item) => (
          <View key={item.id} style={styles.rewardCard}>
            <MaterialIcons name="emoji-events" size={22} color="#F59E0B" />
            <Text style={styles.rewardText}>
              Earned ₹{item.reward} for completing {item.target} deliveries
            </Text>
          </View>
        ))}
    </ScrollView>
  </GradientScreen>
  );
};

export default IncentiveScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  heroCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },

  heroTitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: fontStyle.semiBold,
  },

  heroSub: {
    color: "#dcfce7",
    fontSize: 12,
    marginTop: 4,
  },

  bigNumber: {
    fontSize: 42,
    color: "#fff",
    fontFamily: fontStyle.bold,
    marginTop: 10,
  },

  smallText: {
    color: "#dcfce7",
  },

  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
    marginBottom: 10,
    color: Colors.textDark,
  },

  goalCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  completedCard: {
    backgroundColor: "#ECFDF5",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  goalText: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
  },

  reward: {
    color: "#16A34A",
    fontFamily: fontStyle.bold,
  },

  progressBg: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    marginTop: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  progressText: {
    marginTop: 6,
    fontSize: 12,
    color: "#6B7280",
  },

  rewardCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFBEB",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  rewardText: {
    fontSize: 13,
    color: "#92400E",
  },

  tipBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#EFF6FF",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  tipText: {
    fontSize: 12,
    color: "#1D4ED8",
  },
});