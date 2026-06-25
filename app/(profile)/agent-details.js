import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useAgentStore } from "../../src/store/agentStore";
import { router } from "expo-router";

/* ---------- HELPERS ---------- */
const showValue = (val) =>
  val === null || val === undefined || val === "" ? "NA" : val;

/* ---------- BADGE ---------- */
const StatusBadge = ({ text, color }) => (
  <View style={[styles.badge, { backgroundColor: color + "20" }]}>
    <Text style={[styles.badgeText, { color }]}>{text}</Text>
  </View>
);

/* ---------- INFO ROW ---------- */
const InfoRow = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

/* ---------- SECTION CARD ---------- */
const Section = ({ title, icon, children, isOpen, onPress }) => (
  <View style={styles.card}>
    <TouchableOpacity style={styles.header} onPress={onPress}>
      <View style={styles.headerLeft}>
        <Ionicons name={icon} size={18} color="#16A34A" />
        <Text style={styles.headerText}>{title}</Text>
      </View>

      <Ionicons
        name={isOpen ? "chevron-up" : "chevron-down"}
        size={20}
        color="#16A34A"
      />
    </TouchableOpacity>

    {isOpen && <View style={styles.body}>{children}</View>}
  </View>
);

/* ---------- MAIN ---------- */
const AgentDetailScreen = () => {
  const { getProfile, profile } = useAgentStore();
  const [active, setActive] = useState(null);

  useEffect(() => {
    getProfile();
  }, []);

  if (!profile) return null;

  const { personal_info, documents, vehicle, kit, address } = profile;

  return (
    <GradientScreen>
      <CommonHeader
        title="Agent Profile"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <ScrollView contentContainerStyle={styles.container}>
        {/* 🔥 TOP PROFILE CARD */}
        <View style={styles.profileCard}>
          <Ionicons name="person-circle" size={60} color="#16A34A" />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.name}>
              {showValue(personal_info?.full_name)}
            </Text>
            <Text style={styles.sub}>
              {showValue(personal_info?.mobile_no)}
            </Text>
          </View>
        </View>

        {/* PERSONAL */}
        <Section
          title="Personal Info"
          icon="person-outline"
          isOpen={active === 0}
          onPress={() => setActive(active === 0 ? null : 0)}
        >
          <InfoRow label="Email" value={showValue(personal_info?.email)} />
          <InfoRow label="City" value={showValue(personal_info?.city)} />
          <InfoRow label="Gender" value={showValue(personal_info?.gender)} />
          <InfoRow label="Age" value={showValue(personal_info?.age)} />
        </Section>

        {/* ADDRESS */}
        <Section
          title="Address"
          icon="location-outline"
          isOpen={active === 1}
          onPress={() => setActive(active === 1 ? null : 1)}
        >
          <InfoRow
            label="Building"
            value={showValue(address?.building_complex_name)}
          />
          <InfoRow label="Room" value={showValue(address?.room)} />
          <InfoRow label="Floor" value={showValue(address?.floor)} />
          <InfoRow label="Pincode" value={showValue(address?.pin_code)} />
          <InfoRow label="Landmark" value={showValue(address?.landmark)} />
        </Section>

        {/* DOCUMENTS */}
        <Section
          title="Documents"
          icon="document-text-outline"
          isOpen={active === 2}
          onPress={() => setActive(active === 2 ? null : 2)}
        >
          <InfoRow
            label="Aadhaar"
            value={documents?.aadhaar_front ? "Uploaded" : "NA"}
          />
          <InfoRow
            label="PAN"
            value={documents?.pan_card ? "Uploaded" : "NA"}
          />
          <InfoRow
            label="License"
            value={documents?.driving_licence ? "Uploaded" : "NA"}
          />

          <View style={{ marginTop: 8 }}>
            <StatusBadge
              text={documents?.docs_verified ? "Verified" : "Pending"}
              color={documents?.docs_verified ? "#16A34A" : "#F59E0B"}
            />
          </View>
        </Section>

        {/* VEHICLE */}
        <Section
          title="Vehicle"
          icon="car-outline"
          isOpen={active === 3}
          onPress={() => setActive(active === 3 ? null : 3)}
        >
          <InfoRow label="Type" value={showValue(vehicle?.vehicle_type)} />
          <InfoRow label="Model" value={showValue(vehicle?.model)} />
          <InfoRow label="Color" value={showValue(vehicle?.color)} />
          <InfoRow
            label="Plate"
            value={showValue(vehicle?.licence_plate_number)}
          />
        </Section>

        {/* KIT */}
        <Section
          title="Delivery Kit"
          icon="cube-outline"
          isOpen={active === 4}
          onPress={() => setActive(active === 4 ? null : 4)}
        >
          <View style={styles.chipContainer}>
            {kit?.length > 0 ? (
              kit.map((item, i) => (
                <View key={i} style={styles.chip}>
                  <Text style={styles.chipText}>
                    {item.type.toUpperCase()} {item.size || ""}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={{ color: "#777" }}>No kit assigned</Text>
            )}
          </View>
        </Section>
      </ScrollView>
    </GradientScreen>
  );
};

export default AgentDetailScreen;

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    elevation: 2,
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
  },

  sub: {
    fontSize: 12,
    color: "#6B7280",
  },

  card: {
    marginBottom: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 14,
    elevation: 2,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  headerText: {
    fontSize: 15,
    fontWeight: "600",
  },

  body: {
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    marginTop: 6,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    color: "#6B7280",
  },

  value: {
    fontSize: 14,
    fontWeight: "500",
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  chipText: {
    color: "#fff",
    fontSize: 12,
  },
});
