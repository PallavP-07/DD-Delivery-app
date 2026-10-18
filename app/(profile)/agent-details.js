import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useAgentStore } from "../../src/store/agentStore";
import { Colors } from "../../src/theme";

/* ---------------- HELPERS ---------------- */

const showValue = (value) => {
  if (value === null || value === undefined) return null;

  const text = String(value).trim();
  return text ? text : null;
};

const formatDate = (value) => {
  if (!value) return null;

  // Preserve the date represented in the ISO string rather than
  // shifting a date-only value across time zones.
  const match =
    typeof value === "string" ? value.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;

  const date = match
    ? new Date(
        Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const getStatus = (value) => value === true || Number(value) === 1;

const getProfileImageUri = (path) => {
  if (!path || typeof path !== "string") return null;

  const normalized = path.replace(/\\/g, "/");

  if (/^https?:\/\//i.test(normalized)) return normalized;

  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!apiUrl) return null;

  const serverUrl = apiUrl.replace(/\/api$/i, "");
  return `${serverUrl}/${normalized.replace(/^\/+/, "")}`;
};

const buildAddress = (address = {}) => {
  const building = showValue(address.building_complex_name);
  const room = showValue(address.room);
  const floor = showValue(address.floor);
  const landmark = showValue(address.landmark);
  const pincode = showValue(address.pin_code);

  const parts = [
    building,
    room ? `Room ${room}` : null,
    floor ? `${floor} Floor` : null,
    landmark,
  ].filter(Boolean);

  if (pincode) parts.push(pincode);

  return [...new Set(parts)].join(", ");
};

/* ---------------- SMALL COMPONENTS ---------------- */

const StatusBadge = ({ text, success }) => (
  <View
    style={[
      styles.statusBadge,
      success ? styles.successBadge : styles.pendingBadge,
    ]}
  >
    <View
      style={[
        styles.statusDot,
        { backgroundColor: success ? "#16A34A" : "#D97706" },
      ]}
    />
    <Text
      style={[styles.statusText, { color: success ? "#15803D" : "#B45309" }]}
    >
      {text}
    </Text>
  </View>
);

const InfoItem = ({ label, value, icon }) => (
  <View style={styles.infoItem}>
    {icon ? (
      <Ionicons name={icon} size={15} color="#84918A" style={styles.infoIcon} />
    ) : null}

    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue} numberOfLines={3} selectable>
      {showValue(value) || "Not provided"}
    </Text>
  </View>
);

const Section = ({ title, icon, isOpen, onPress, children }) => (
  <View style={styles.section}>
    <TouchableOpacity
      style={styles.sectionHeader}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
    >
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={19} color={Colors.primary} />
      </View>

      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.chevron}>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color="#64748B"
        />
      </View>
    </TouchableOpacity>

    {isOpen && <View style={styles.sectionBody}>{children}</View>}
  </View>
);

const EmptyState = ({ text }) => (
  <View style={styles.emptyState}>
    <Ionicons name="information-circle-outline" size={20} color="#94A3B8" />
    <Text style={styles.emptyText}>{text}</Text>
  </View>
);

/* ---------------- MAIN SCREEN ---------------- */

const AgentDetailScreen = () => {
  const { getProfile, profile } = useAgentStore();

  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(!profile);
  const [loadError, setLoadError] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoadError(false);
        await getProfile();
      } catch (error) {
        console.error("Failed to load profile:", error);
        if (mounted) setLoadError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [getProfile]);

  const toggleSection = (index) => {
    setActive((current) => (current === index ? null : index));
  };

  const personal = profile?.personal_info || {};
  const address = profile?.address || {};
  const documents = profile?.documents || {};
  const vehicle = profile?.vehicle || {};
  const kit = Array.isArray(profile?.kit) ? profile.kit : [];

  const imageUri = getProfileImageUri(documents.person_image);
  const name = showValue(personal.full_name) || "Agent Profile";
  const phone =
    showValue(personal.mobile_no) || showValue(profile?.mobile_number);

  const addressText = buildAddress(address);
  const agentVerified = getStatus(profile?.is_verified);
  const docsVerified = getStatus(documents.docs_verified);

  const personalItems = [
    {
      label: "Date of birth",
      value: formatDate(personal.DOB),
      icon: "calendar-outline",
    },
    {
      label: "Age",
      value: personal.age ? `${personal.age} years` : null,
      icon: "hourglass-outline",
    },
    {
      label: "Gender",
      value: personal.gender,
      icon: "person-outline",
    },
    {
      label: "City",
      value: personal.city,
      icon: "location-outline",
    },
    {
      label: "Email",
      value: personal.email,
      icon: "mail-outline",
    },
    {
      label: "Delivery type",
      value: personal.delivery_type
        ?.split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .join(" · "),
      icon: "briefcase-outline",
    },
  ];

  if (loading && !profile) {
    return (
      <GradientScreen>
        <CommonHeader title="My Profile" onBackPress={() => router.back()} />
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.mutedText}>Loading your profile...</Text>
        </View>
      </GradientScreen>
    );
  }

  if (!profile) {
    return (
      <GradientScreen>
        <CommonHeader title="My Profile" onBackPress={() => router.back()} />
        <View style={styles.centerState}>
          <View style={styles.emptyAvatar}>
            <Ionicons name="person-outline" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.errorTitle}>
            {loadError ? "Couldn't load profile" : "Profile unavailable"}
          </Text>
          <Text style={styles.mutedText}>
            Check your connection and try again.
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={async () => {
              setLoading(true);
              setLoadError(false);
              try {
                await getProfile();
              } catch (error) {
                console.error("Profile retry failed:", error);
                setLoadError(true);
              } finally {
                setLoading(false);
              }
            }}
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </GradientScreen>
    );
  }

  return (
    <GradientScreen>
      <CommonHeader title="My Profile" onBackPress={() => router.back()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFILE SUMMARY */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            {imageUri && !imageFailed ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.avatarImage}
                onError={() => setImageFailed(true)}
              />
            ) : (
              <Ionicons name="person" size={34} color={Colors.primary} />
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name} numberOfLines={2}>
              {name}
            </Text>

            <Text style={styles.mobile}>
              {phone || "Phone number not provided"}
            </Text>

            <View style={styles.badgeRow}>
              <StatusBadge
                text={agentVerified ? "Verified agent" : "Verification pending"}
                success={agentVerified}
              />
            </View>
          </View>
        </View>

        {/* PERSONAL DETAILS */}
        <Section
          title="Personal details"
          icon="person-outline"
          isOpen={active === 0}
          onPress={() => toggleSection(0)}
        >
          <View style={styles.infoGrid}>
            {personalItems.map((item) => (
              <InfoItem
                key={item.label}
                label={item.label}
                value={item.value}
                icon={item.icon}
              />
            ))}
          </View>
        </Section>

        {/* ADDRESS */}
        <Section
          title="Address"
          icon="location-outline"
          isOpen={active === 1}
          onPress={() => toggleSection(1)}
        >
          {addressText ? (
            <View style={styles.addressCard}>
              <View style={styles.addressPin}>
                <Ionicons name="location" size={21} color={Colors.primary} />
              </View>

              <View style={styles.addressContent}>
                <Text style={styles.addressHeading}>Registered address</Text>
                <Text style={styles.addressText}>{addressText}</Text>
              </View>
            </View>
          ) : (
            <EmptyState text="No address added yet" />
          )}
        </Section>

        {/* DOCUMENTS */}
        <Section
          title="Documents"
          icon="document-text-outline"
          isOpen={active === 2}
          onPress={() => toggleSection(2)}
        >
          <View style={styles.documentStatus}>
            <View style={styles.documentStatusText}>
              <Text style={styles.strongText}>Document verification</Text>
              <Text style={styles.smallMutedText}>Overall review status</Text>
            </View>
            <StatusBadge
              text={docsVerified ? "Verified" : "Pending"}
              success={docsVerified}
            />
          </View>

          <View style={styles.separator} />

          {[
            ["Aadhaar front", documents.aadhaar_front],
            ["Aadhaar back", documents.aadhaar_back],
            ["PAN card", documents.pan_card],
            ["Driving licence", documents.driving_licence],
            ["Profile photo", documents.person_image],
          ].map(([label, path]) => (
            <View key={label} style={styles.documentRow}>
              <View style={styles.documentLeft}>
                <Ionicons name="document-outline" size={18} color="#84918A" />
                <Text style={styles.documentLabel}>{label}</Text>
              </View>

              <View style={styles.uploadStatus}>
                <Ionicons
                  name={path ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={path ? "#16A34A" : "#94A3B8"}
                />
                <Text
                  style={[styles.uploadText, !path && styles.notUploadedText]}
                >
                  {path ? "Uploaded" : "Not uploaded"}
                </Text>
              </View>
            </View>
          ))}
        </Section>

        {/* VEHICLE */}
        <Section
          title="Vehicle details"
          icon="car-outline"
          isOpen={active === 3}
          onPress={() => toggleSection(3)}
        >
          {Object.values(vehicle).every(
            (value) => value == null || value === "",
          ) ? (
            <EmptyState text="No vehicle details added yet" />
          ) : (
            <>
              <View style={styles.infoGrid}>
                <InfoItem label="Vehicle type" value={vehicle.vehicle_type} />
                <InfoItem label="Model" value={vehicle.model} />
                <InfoItem label="Color" value={vehicle.color} />
                <InfoItem
                  label="Licence plate"
                  value={vehicle.licence_plate_number}
                />
                <InfoItem
                  label="Registration number"
                  value={vehicle.registration_num}
                />
                <InfoItem
                  label="Manufacture year"
                  value={vehicle.manufacture_year}
                />
              </View>

              <View style={styles.separator} />

              <View style={styles.documentStatus}>
                <Text style={styles.strongText}>Vehicle verification</Text>
                <StatusBadge
                  text={
                    getStatus(vehicle.vehicle_verified) ? "Verified" : "Pending"
                  }
                  success={getStatus(vehicle.vehicle_verified)}
                />
              </View>
            </>
          )}
        </Section>

        {/* DELIVERY KIT */}
        <Section
          title="Delivery kit"
          icon="cube-outline"
          isOpen={active === 4}
          onPress={() => toggleSection(4)}
        >
          {kit.length === 0 ? (
            <EmptyState text="No delivery kit assigned yet" />
          ) : (
            <View style={styles.kitList}>
              {kit.map((item, index) => {
                const assigned = getStatus(item.selected);
                const type = (showValue(item.type) || "Kit item")
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (char) => char.toUpperCase());

                return (
                  <View
                    key={item.id ?? `${item.type}-${index}`}
                    style={styles.kitItem}
                  >
                    <View style={styles.kitIcon}>
                      <Ionicons
                        name="cube-outline"
                        size={20}
                        color={Colors.primary}
                      />
                    </View>

                    <View style={styles.kitInfo}>
                      <Text style={styles.kitName}>{type}</Text>
                      <Text style={styles.kitSize}>
                        Size: {showValue(item.size) || "Not applicable"}
                      </Text>
                    </View>

                    <StatusBadge
                      text={assigned ? "Assigned" : "Not assigned"}
                      success={assigned}
                    />
                  </View>
                );
              })}
            </View>
          )}
        </Section>

        {/* ACCOUNT */}
        <Section
          title="Account overview"
          icon="shield-checkmark-outline"
          isOpen={active === 5}
          onPress={() => toggleSection(5)}
        >
          <View style={styles.infoGrid}>
            <InfoItem label="Agent ID" value={profile.id} />
            <InfoItem
              label="Onboarding"
              value={
                getStatus(profile.onboarding_completed)
                  ? "Completed"
                  : "Incomplete"
              }
            />
          </View>

          <View style={styles.documentStatus}>
            <Text style={styles.strongText}>Health insurance form</Text>
            <StatusBadge
              text={
                getStatus(profile.is_health_insurance_filled)
                  ? "Completed"
                  : "Incomplete"
              }
              success={getStatus(profile.is_health_insurance_filled)}
            />
          </View>

          <View style={styles.documentStatus}>
            <Text style={styles.strongText}>Terms and conditions</Text>
            <StatusBadge
              text={
                getStatus(profile.terms_accepted) ? "Accepted" : "Not accepted"
              }
              success={getStatus(profile.terms_accepted)}
            />
          </View>
        </Section>

        <Text style={styles.footer}>
          Your profile information helps us keep your account up to date.
        </Text>
      </ScrollView>
    </GradientScreen>
  );
};

export default AgentDetailScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 30,
  },

  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },

  mutedText: {
    color: "#7B8794",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 10,
  },

  emptyAvatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "#EAF6EE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  errorTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#17211B",
  },

  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 17,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#EDF1EE",
    shadowColor: "#1B3825",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: "#EAF6EE",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },

  name: {
    fontSize: 19,
    fontWeight: "700",
    color: "#18251D",
    letterSpacing: -0.3,
  },

  mobile: {
    fontSize: 13,
    color: "#748078",
    marginTop: 5,
  },

  badgeRow: {
    flexDirection: "row",
    marginTop: 10,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  successBadge: {
    backgroundColor: "#EAF7EF",
  },

  pendingBadge: {
    backgroundColor: "#FFF5E5",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#EDF1EE",
    overflow: "hidden",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  sectionIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDF7F0",
    marginRight: 12,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "650",
    color: "#243329",
  },

  chevron: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#F6F8F6",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionBody: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E8EDE9",
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 15,
  },

  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -5,
  },

  infoItem: {
    width: "50%",
    paddingHorizontal: 8,
    paddingVertical: 10,
    marginBottom: 3,
  },

  infoIcon: {
    marginBottom: 7,
  },

  infoLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#89958D",
    marginBottom: 5,
  },

  infoValue: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
    color: "#29372E",
  },

  addressCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#F6FAF7",
    borderWidth: 1,
    borderColor: "#EAF1EB",
  },

  addressPin: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#E5F3E9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  addressContent: {
    flex: 1,
  },

  addressHeading: {
    fontSize: 11,
    fontWeight: "600",
    color: "#849087",
    marginBottom: 5,
  },

  addressText: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
    color: "#29372E",
  },

  documentStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 10,
  },

  documentStatusText: {
    flex: 1,
  },

  strongText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#344238",
  },

  smallMutedText: {
    fontSize: 11,
    color: "#89958D",
    marginTop: 4,
  },

  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E8EDE9",
    marginVertical: 5,
  },

  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingVertical: 11,
  },

  documentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flex: 1,
  },

  documentLabel: {
    fontSize: 12,
    color: "#526057",
    flexShrink: 1,
  },

  uploadStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  uploadText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#15803D",
  },

  notUploadedText: {
    color: "#94A3B8",
  },

  kitList: {
    gap: 9,
  },

  kitItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 13,
    backgroundColor: "#F8FAF8",
  },

  kitIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#EAF6EE",
    alignItems: "center",
    justifyContent: "center",
  },

  kitInfo: {
    flex: 1,
  },

  kitName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#29372E",
  },

  kitSize: {
    fontSize: 11,
    color: "#87928A",
    marginTop: 4,
  },

  emptyState: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },

  emptyText: {
    fontSize: 12,
    color: "#87928A",
  },

  footer: {
    textAlign: "center",
    fontSize: 11,
    lineHeight: 17,
    color: "#97A199",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
});
