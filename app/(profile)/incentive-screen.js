import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle } from "../../src/theme";
import { router } from "expo-router";
import { incentiveApi } from "../../src/api/IncentiveApi";
import { useAgentStore } from "../../src/store/agentStore";
import { getRoleRoutes } from "../../src/navigation/roleRoutes";
import { fs } from "../../src/utils/scale";
const IncentiveScreen = () => {
  const [loading, setLoading] = useState(true);
  const [incentives, setIncentives] = useState([]);
  const [claimingId, setClaimingId] = useState(null);
  // const { profile, profileFetched } = useAgentStore();

  // if (!profileFetched || !profile) {
  //   return null;
  // }

  // const routes = getRoleRoutes(profile?.personal_info?.delivery_type);
  /* ---------- FETCH ---------- */

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      setLoading(true);

      const res = await incentiveApi.getIncentives();

      setIncentives(res?.data?.items || []);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to load incentives",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ---------- CURRENT ---------- */

  const currentDeliveries = useMemo(() => {
    if (!incentives.length) return 0;

    return Math.max(...incentives.map((i) => i.no_of_deliveries));
  }, [incentives]);

  /* ---------- CLAIM ---------- */

  const handleClaim = async (id) => {
    try {
      setClaimingId(id);

      await incentiveApi.claimIncentive(id);

      Toast.show({
        type: "success",
        text1: "Reward claimed successfully 🎉",
      });

      getData();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Claim failed",
      });
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <GradientScreen>
      <CommonHeader
        title="Incentives"
        // onBackPress={() => router.replace(routes.profile)}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO */}

        <LinearGradient colors={["#16A34A", "#22C55E"]} style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroTitle}>Today's Incentives</Text>

              <Text style={styles.heroSub}>
                Complete deliveries & unlock bonuses
              </Text>
            </View>

            <View style={styles.heroIcon}>
              <Ionicons name="gift" size={28} color="#fff" />
            </View>
          </View>

          <Text style={styles.bigNumber}>{currentDeliveries}</Text>

          <Text style={styles.smallText}>Deliveries Completed</Text>
        </LinearGradient>

        {/* GOALS */}

        <Text style={styles.sectionTitle}>Incentive Milestones</Text>

        {loading ? (
          <Text style={styles.loading}>Loading incentives...</Text>
        ) : incentives.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="gift-outline" size={42} color="#9CA3AF" />

            <Text style={styles.emptyTitle}>No incentives available</Text>

            <Text style={styles.emptySub}>New rewards will appear soon</Text>
          </View>
        ) : (
          incentives.map((item) => {
            const progress = Math.min(
              (currentDeliveries / item.no_of_deliveries) * 100,
              100,
            );

            const completed = currentDeliveries >= item.no_of_deliveries;

            return (
              <View
                key={item.id}
                style={[styles.goalCard, completed && styles.completedCard]}
              >
                {/* TOP */}

                <View style={styles.rowBetween}>
                  <View style={styles.goalLeft}>
                    <View
                      style={[
                        styles.iconCircle,

                        {
                          backgroundColor: completed ? "#DCFCE7" : "#FEF3C7",
                        },
                      ]}
                    >
                      <Ionicons
                        name={completed ? "checkmark-circle" : "flame"}
                        size={18}
                        color={completed ? "#16A34A" : "#F59E0B"}
                      />
                    </View>

                    <View>
                      <Text style={styles.goalTitle}>
                        {item.no_of_deliveries} Deliveries
                      </Text>

                      <Text style={styles.goalSub}>
                        Complete target to unlock reward
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.reward}>₹{item.amount}</Text>
                </View>

                {/* PROGRESS */}

                <View style={styles.progressBg}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progress}%`,
                        backgroundColor: completed ? "#22C55E" : "#F59E0B",
                      },
                    ]}
                  />
                </View>

                {/* FOOTER */}

                <View
                  style={[
                    styles.rowBetween,
                    {
                      marginTop: 10,
                    },
                  ]}
                >
                  <Text style={styles.progressText}>
                    {completed
                      ? "Target Completed 🎉"
                      : `${currentDeliveries}/${item.no_of_deliveries} deliveries`}
                  </Text>

                  {completed && (
                    <TouchableOpacity
                      disabled={claimingId === item.id}
                      style={styles.claimBtn}
                      onPress={() => handleClaim(item.id)}
                    >
                      <Text style={styles.claimText}>
                        {claimingId === item.id ? "Claiming..." : "Claim"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}

        {/* REWARD HISTORY */}

        {incentives.some((i) => currentDeliveries >= i.no_of_deliveries) && (
          <>
            <Text style={styles.sectionTitle}>Rewards Earned</Text>

            {incentives
              .filter((i) => currentDeliveries >= i.no_of_deliveries)
              .map((item) => (
                <View key={item.id} style={styles.rewardCard}>
                  <MaterialIcons
                    name="emoji-events"
                    size={22}
                    color="#F59E0B"
                  />

                  <Text style={styles.rewardText}>
                    Earned ₹{item.amount} for {item.no_of_deliveries} deliveries
                  </Text>
                </View>
              ))}
          </>
        )}
      </ScrollView>
    </GradientScreen>
  );
};

export default IncentiveScreen;

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  heroCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 30,

    backgroundColor: "rgba(255,255,255,0.18)",

    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    color: "#fff",
    fontSize: fs(16),
    fontFamily: fontStyle.semiBold,
  },

  heroSub: {
    color: "#DCFCE7",
    fontSize: fs(12),
  },

  bigNumber: {
    fontSize: fs(34),
    color: "#fff",
    fontFamily: fontStyle.bold,
  },

  smallText: {
    color: "#DCFCE7",
    fontSize: fs(14),
  },

  sectionTitle: {
    fontSize: fs(18),
    marginBottom: 14,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  goalCard: {
    backgroundColor: "#fff",

    borderRadius: 20,

    padding: 16,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: "#F3F4F6",
  },

  completedCard: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  goalLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 24,

    alignItems: "center",
    justifyContent: "center",

    marginRight: 12,
  },

  goalTitle: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
  },

  goalSub: {
    fontSize: fs(12),
    color: "#6B7280",
    marginTop: 2,
  },

  reward: {
    color: "#16A34A",
    fontSize: fs(18),
    fontFamily: fontStyle.bold,
  },

  progressBg: {
    height: 10,

    backgroundColor: "#E5E7EB",

    borderRadius: 20,

    marginTop: 16,

    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 20,
  },

  progressText: {
    fontSize: fs(12),
    color: "#6B7280",
  },

  claimBtn: {
    backgroundColor: "#16A34A",

    paddingHorizontal: 14,
    paddingVertical: 8,

    borderRadius: 12,
  },

  claimText: {
    color: "#fff",

    fontSize: fs(12),

    fontFamily: fontStyle.semiBold,
  },

  rewardCard: {
    flexDirection: "row",

    alignItems: "center",

    backgroundColor: "#FFFBEB",

    padding: 14,

    borderRadius: 16,

    marginBottom: 12,
  },

  rewardText: {
    marginLeft: 10,

    color: "#92400E",

    flex: 1,

    fontSize: fs(13),
  },

  loading: {
    textAlign: "center",
    marginTop: 30,
    color: "#6B7280",
  },

  emptyCard: {
    backgroundColor: "#fff",

    borderRadius: 20,

    padding: 30,

    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 12,

    fontSize: fs(16),

    fontFamily: fontStyle.semiBold,
  },

  emptySub: {
    marginTop: 4,

    fontSize: fs(13),

    color: "#6B7280",
  },
});
