import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { fs } from "../../utils/scale";

const InsuranceSummary = ({ data }) => {
  return (
    <View style={styles.card}>
      {/* STATUS BADGE */}
      <View style={styles.statusRow}>
        <MaterialIcons name="verified" size={16} color="#16A34A" />
        <Text style={styles.statusText}>Completed</Text>
      </View>

      {/* NAME */}
      <Text style={styles.name}>{data.full_name}</Text>

      {/* INFO PILLS */}
      <View style={styles.pillRow}>
        <View style={styles.pill}>
          <Text style={styles.pillLabel}>Age</Text>
          <Text style={styles.pillValue}>{data.age}</Text>
        </View>

        <View style={styles.pill}>
          <Text style={styles.pillLabel}>Gender</Text>
          <Text style={styles.pillValue}>{data.gender}</Text>
        </View>
      </View>

      {/* HEALTH */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Details</Text>

        <View style={styles.infoBox}>
          <View style={styles.row}>
            <Text style={styles.label}>Surgery</Text>
            <Text style={styles.value}>{data.has_surgery ? "Yes" : "No"}</Text>
          </View>

          {data.has_surgery && (
            <Text style={styles.subText}>{data.surgery_details}</Text>
          )}

          <View style={styles.row}>
            <Text style={styles.label}>Diseases</Text>
            <Text style={styles.value}>
              {data.has_pre_existing_disease
                ? data.diseases.join(", ")
                : "None"}
            </Text>
          </View>
        </View>
      </View>

      {/* NOMINEES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Beneficiaries</Text>

        {data.nominees?.map((n, i) => (
          <View key={i} style={styles.nomineeCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={16} color="#555" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.nomineeName}>{n.full_name}</Text>
              <Text style={styles.nomineeMeta}>{n.relation}</Text>
            </View>

            {n.is_primary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryText}>Primary</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

export default InsuranceSummary;
const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 18,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },

  statusText: {
    color: "#16A34A",
    fontSize: fs(12),
    fontWeight: "600",
  },

  name: {
    fontSize: fs(20),
    fontWeight: "700",
    color: "#111",
    marginBottom: 14,
  },

  pillRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },

  pill: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    padding: 10,
  },

  pillLabel: {
    fontSize: fs(11),
    color: "#777",
  },

  pillValue: {
    fontSize: fs(15),
    fontWeight: "600",
    marginTop: 2,
  },

  section: {
    marginTop: 14,
  },

  sectionTitle: {
    fontSize: fs(13),
    fontWeight: "600",
    marginBottom: 8,
    color: "#444",
  },

  infoBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },

  label: {
    fontSize: fs(12),
    color: "#777",
  },

  value: {
    fontSize: fs(13),
    fontWeight: "600",
    color: "#111",
  },

  subText: {
    fontSize: fs(11),
    color: "#666",
    marginBottom: 4,
  },

  nomineeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 14,
    marginBottom: 8,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  nomineeName: {
    fontWeight: "600",
    fontSize: fs(13),
  },

  nomineeMeta: {
    fontSize: fs(11),
    color: "#777",
  },

  primaryBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  primaryText: {
    fontSize: fs(10),
    color: "#16A34A",
    fontWeight: "600",
  },
});
