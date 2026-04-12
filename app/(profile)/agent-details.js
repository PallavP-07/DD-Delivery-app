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

/* ================= HELPER ================= */
const showValue = (val) => {
  if (val === null || val === undefined || val === "") return "NA";
  return val;
};

/* ================= INFO ROW ================= */
const InfoRow = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

/* ================= ACCORDION ================= */
const Accordion = ({ title, children, isOpen, onPress, isVisible = true }) => {
  if (!isVisible) return null;

  return (
    <View style={styles.accordionContainer}>
      {/* HEADER */}
      <TouchableOpacity style={styles.header} onPress={onPress}>
        <Text style={styles.headerText}>{title}</Text>

        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={20}
          color="#4CAF50"
        />
      </TouchableOpacity>

      {/* BODY */}
      {isOpen && <View style={styles.body}>{children}</View>}
    </View>
  );
};

/* ================= MAIN SCREEN ================= */
const AgentDetailScreen = () => {
  const { getProfile, profile } = useAgentStore();
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    getProfile();
  }, []);

  if (!profile) return null;

  const { personal_info, documents, vehicle, kit, address } = profile;

  return (
    <GradientScreen>
      <CommonHeader title={"Agent Details"} />

      <ScrollView contentContainerStyle={styles.container}>
        {/* PERSONAL INFO */}
        <Accordion
          title="Personal Information"
          isOpen={activeIndex === 0}
          onPress={() => setActiveIndex(activeIndex === 0 ? null : 0)}
          isVisible={!!personal_info}
        >
          <InfoRow label="Name" value={showValue(personal_info?.full_name)} />
          <InfoRow label="Mobile" value={showValue(personal_info?.mobile_no)} />
          <InfoRow label="Email" value={showValue(personal_info?.email)} />
          <InfoRow label="City" value={showValue(personal_info?.city)} />
          <InfoRow label="Gender" value={showValue(personal_info?.gender)} />
          <InfoRow label="Age" value={showValue(personal_info?.age)} />
        </Accordion>

        {/* ADDRESS */}
        <Accordion
          title="Address"
          isOpen={activeIndex === 1}
          onPress={() => setActiveIndex(activeIndex === 1 ? null : 1)}
          isVisible={!!address}
        >
          <InfoRow
            label="Building"
            value={showValue(address?.building_complex_name)}
          />
          <InfoRow label="Room" value={showValue(address?.room)} />
          <InfoRow label="Floor" value={showValue(address?.floor)} />
          <InfoRow label="Pincode" value={showValue(address?.pin_code)} />
          <InfoRow label="Landmark" value={showValue(address?.landmark)} />
        </Accordion>

        {/* DOCUMENTS */}
        <Accordion
          title="Documents"
          isOpen={activeIndex === 2}
          onPress={() => setActiveIndex(activeIndex === 2 ? null : 2)}
          isVisible={!!documents}
        >
          <InfoRow
            label="Aadhaar"
            value={documents?.aadhaar_front ? "Uploaded ✅" : "NA"}
          />
          <InfoRow
            label="PAN"
            value={documents?.pan_card ? "Uploaded ✅" : "NA"}
          />
          <InfoRow
            label="License"
            value={documents?.driving_licence ? "Uploaded ✅" : "NA"}
          />
          <InfoRow
            label="Verification"
            value={documents?.docs_verified ? "Verified 🟢" : "Pending 🟡"}
          />
        </Accordion>

        {/* VEHICLE */}
        <Accordion
          title="Vehicle Details"
          isOpen={activeIndex === 3}
          onPress={() => setActiveIndex(activeIndex === 3 ? null : 3)}
          isVisible={!!vehicle}
        >
          <InfoRow label="Type" value={showValue(vehicle?.vehicle_type)} />
          <InfoRow label="Model" value={showValue(vehicle?.model)} />
          <InfoRow label="Color" value={showValue(vehicle?.color)} />
          <InfoRow
            label="Plate"
            value={showValue(vehicle?.licence_plate_number)}
          />
        </Accordion>

        {/* DELIVERY KIT */}
        <Accordion
          title="Delivery Kit"
          isOpen={activeIndex === 4}
          onPress={() => setActiveIndex(activeIndex === 4 ? null : 4)}
          isVisible={kit?.length > 0}
        >
          <View style={styles.chipContainer}>
            {kit?.map((item, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>
                  {item.type.toUpperCase()} {item.size || ""}
                </Text>
              </View>
            ))}
          </View>
        </Accordion>
      </ScrollView>
    </GradientScreen>
  );
};

export default AgentDetailScreen;

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },

  accordionContainer: {
    marginBottom: 14,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1B5E20",
  },

  body: {
    backgroundColor: "#F1F8F4",
    padding: 14,
    borderRadius: 14,
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#E0F2E9",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    color: "#666",
  },

  value: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  chipText: {
    color: "#fff",
    fontSize: 12,
  },
});
