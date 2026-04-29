import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";

const COLORS = {
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceSoft: "#F9FAFB",
  surfaceTint: "#F0FDF4",
  border: "#E5E7EB",
  borderSoft: "#EEF2F7",
  text: "#0F172A",
  subText: "#64748B",
  muted: "#94A3B8",
  primary: "#22C55E",
  primaryDark: "#16A34A",
  primarySoft: "#DCFCE7",
  accent: "#14B8A6",
  info: "#3B82F6",
  warning: "#F59E0B",
  danger: "#EF4444",
  shadow: "#0F172A",
};

const USER = {
  name: "Rahul Sharma",
  phone: "9999999999",
  vendorPhone: "8888888888",
  userAddress: "Sector 62, Noida",
  vendorAddress: "Tiffin Center, Sector 50",
  distance: "3.2 km",
  eta: "12 mins",
  time: "12:30 PM",
};

const getWeekData = () =>
  Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    date: `Apr ${20 + i}`,
    status: i === 0 ? "pending" : "delivered",
  }));

const STATUS = {
  pending: { label: "Pending", color: COLORS.danger, bg: "#FEF2F2" },
  picked: { label: "Picked", color: COLORS.warning, bg: "#FFFBEB" },
  delivered: { label: "Delivered", color: COLORS.primaryDark, bg: "#F0FDF4" },
};

function StatChip({ icon, label }) {
  return (
    <View style={styles.statChip}>
      <View style={styles.statIconWrap}>
        <Ionicons name={icon} size={15} color={COLORS.primaryDark} />
      </View>
      <Text style={styles.statText}>{label}</Text>
    </View>
  );
}

function Stepper({ status }) {
  const steps = ["Picked", "On Route", "Delivered"];
  const current = status === "pending" ? 0 : status === "picked" ? 1 : 2;

  return (
    <View style={styles.stepperRow}>
      {steps.map((step, index) => {
        const done = index <= current;
        const last = index === steps.length - 1;

        return (
          <View key={step} style={styles.stepBlock}>
            <View
              style={[
                styles.stepCircle,
                done ? styles.stepCircleDone : styles.stepCircleIdle,
              ]}
            >
              {done ? (
                <Ionicons name="checkmark" size={12} color="#fff" />
              ) : null}
            </View>

            <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>
              {step}
            </Text>

            {!last && (
              <View
                style={[
                  styles.stepLine,
                  { backgroundColor: index < current ? COLORS.primary : COLORS.border },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

function ActionButton({ icon, label, color, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          borderColor: `${color}22`,
          backgroundColor: `${color}10`,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.actionBadge, { backgroundColor: color }]}>
        <Ionicons name={icon} size={16} color="#fff" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

export default function TiffinOrderScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [days, setDays] = useState(getWeekData());

  const todayIndex = 0;
  const today = days[todayIndex];
  const currentStatus = STATUS[today.status];

  const updateStatus = () => {
    setDays((prev) =>
      prev.map((item, i) => {
        if (i !== todayIndex) return item;
        if (item.status === "pending") return { ...item, status: "picked" };
        if (item.status === "picked") return { ...item, status: "delivered" };
        return item;
      })
    );
  };

  const call = async (phone) => {
    const url = `tel:${phone}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
  };

  const openMap = async () => {
    const destination = encodeURIComponent(USER.userAddress);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
  };

  return (
    <GradientScreen>
      <CommonHeader title="Order details" />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>

        <View style={styles.container}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + 96 },
            ]}
          >
            <View style={styles.headerCard}>
              <LinearGradient
                colors={["#FFFFFF", "#F8FAFC"]}
                style={styles.headerGradient}
              >
                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{USER.name}</Text>
                    <Text style={styles.orderId}>Order #{id}</Text>
                  </View>

                  <View style={[styles.statusChip, { backgroundColor: currentStatus.bg }]}>
                    <Text style={[styles.statusText, { color: currentStatus.color }]}>
                      {currentStatus.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.heroPill}>
                  <Ionicons name="alarm-outline" size={17} color={COLORS.primaryDark} />
                  <Text style={styles.heroPillText}>Deliver before {USER.time}</Text>
                </View>

                <View style={styles.metricsRow}>
                  <StatChip icon="bicycle-outline" label={USER.distance} />
                  <StatChip icon="time-outline" label={USER.eta} />
                  <StatChip icon="navigate-outline" label="Live tracking" />
                </View>

                <View style={styles.addressCard}>
                  <View style={styles.addressRow}>
                    <View style={[styles.addressDot, { backgroundColor: COLORS.primary }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.addressLabel}>Pickup</Text>
                      <Text style={styles.addressText}>{USER.vendorAddress}</Text>
                    </View>
                  </View>

                  <View style={styles.addressDivider} />

                  <View style={styles.addressRow}>
                    <View style={[styles.addressDot, { backgroundColor: COLORS.info }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.addressLabel}>Drop</Text>
                      <Text style={styles.addressText}>{USER.userAddress}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Delivery flow</Text>
                    <Text style={styles.sectionSub}>
                      {today.status === "pending"
                        ? "Waiting for pickup"
                        : today.status === "picked"
                        ? "Heading to customer"
                        : "Completed"}
                    </Text>
                  </View>

                  <Stepper status={today.status} />
                </View>

                {today.status !== "delivered" && (
                  <Pressable
                    onPress={updateStatus}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && { transform: [{ scale: 0.99 }], opacity: 0.95 },
                    ]}
                  >
                    <Ionicons
                      name={today.status === "pending" ? "bag-check-outline" : "checkmark-circle-outline"}
                      size={18}
                      color="#fff"
                    />
                    <Text style={styles.primaryButtonText}>
                      {today.status === "pending" ? "Start Pickup" : "Mark Delivered"}
                    </Text>
                  </Pressable>
                )}

                <View style={styles.actionsRow}>
                  <ActionButton
                    icon="call-outline"
                    label="Customer"
                    color={COLORS.info}
                    onPress={() => call(USER.phone)}
                  />
                  <ActionButton
                    icon="restaurant-outline"
                    label="Vendor"
                    color={COLORS.primaryDark}
                    onPress={() => call(USER.vendorPhone)}
                  />
                  <ActionButton
                    icon="navigate-outline"
                    label="Map"
                    color={COLORS.accent}
                    onPress={openMap}
                  />
                </View>
              </LinearGradient>
            </View>

            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Recent days</Text>
              <Text style={styles.historySub}>Last 7 delivery records</Text>
            </View>

            <FlatList
              scrollEnabled={false}
              data={days}
              keyExtractor={(item) => item.day.toString()}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              renderItem={({ item }) => {
                const s = STATUS[item.status];
                return (
                  <View style={styles.historyCard}>
                    <View style={{ flex: 1 }}>
                      <View style={[styles.historyBadge, { backgroundColor: s.bg }]}>
                        <Text style={[styles.historyBadgeText, { color: s.color }]}>
                          {s.label}
                        </Text>
                      </View>
                      <Text style={styles.historyDay}>Day {item.day}</Text>
                      <Text style={styles.historyDate}>{item.date}</Text>
                    </View>

                    <View style={[styles.historyIconWrap, { backgroundColor: `${s.color}12` }]}>
                      <Ionicons
                        name={
                          item.status === "delivered"
                            ? "checkmark-circle"
                            : item.status === "picked"
                            ? "bicycle"
                            : "time"
                        }
                        size={18}
                        color={s.color}
                      />
                    </View>
                  </View>
                );
              }}
            />
          </ScrollView>
        </View>
      </SafeAreaView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  headerCard: {
    borderRadius: 28,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  headerGradient: {
    padding: 18,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },
  orderId: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.subText,
    fontWeight: "500",
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "800",
  },
  heroPill: {
    marginTop: 14,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceTint,
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },
  heroPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  metricsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surfaceSoft,
  },
  statIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primarySoft,
  },
  statText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },
  addressCard: {
    marginTop: 14,
    backgroundColor: "#FCFCFD",
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  addressDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    marginTop: 5,
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.subText,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.text,
    fontWeight: "600",
  },
  addressDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
    marginVertical: 12,
    marginLeft: 4,
  },
  sectionBlock: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSub: {
    fontSize: 12,
    color: COLORS.subText,
    fontWeight: "600",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepBlock: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  stepCircleDone: {
    backgroundColor: COLORS.primary,
  },
  stepCircleIdle: {
    backgroundColor: "#E2E8F0",
  },
  stepLine: {
    position: "absolute",
    top: 13,
    left: "50%",
    right: "-50%",
    height: 2,
    zIndex: 1,
  },
  stepLabel: {
    marginTop: 8,
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: "600",
    textAlign: "center",
  },
  stepLabelDone: {
    color: COLORS.primaryDark,
    fontWeight: "700",
  },
  primaryButton: {
    marginTop: 18,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 18,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },
  historyHeader: {
    marginBottom: 10,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },
  historySub: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.subText,
    fontWeight: "500",
  },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  historyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  historyBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  historyDay: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },
  historyDate: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.subText,
    fontWeight: "500",
  },
  historyIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});