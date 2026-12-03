import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Modal,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useAgentStore } from "../../src/store/agentStore";
import { Colors, Radius } from "../../src/theme";
import { fs } from "../../src/utils/scale";

/* ---------------- HELPERS ---------------- */

const showValue = (value) => {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "string" && !value.trim()) return null;

  return String(value).trim();
};

const displayValue = (value, fallback = "Not provided") =>
  showValue(value) || fallback;

const getStatus = (value) => value === true || Number(value) === 1;

const formatDate = (value) => {
  if (!value) return null;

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

const formatLabel = (value) => {
  if (!value) return "";

  return String(value)
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "object" && item !== null ? item.name : item,
      )
      .filter((item) => showValue(item))
      .join(", ");
  }

  return showValue(value);
};

const getProfileImageUri = (path) => {
  if (!path || typeof path !== "string") return null;

  const normalized = path.trim().replace(/\\/g, "/");

  if (/^https?:\/\//i.test(normalized)) return normalized;

  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

  if (!apiUrl) return null;

  const serverUrl = apiUrl.replace(/\/api$/i, "");

  return `${serverUrl}/${normalized.replace(/^\/+/, "")}`;
};

const buildAddress = (address = {}) => {
  const parts = [
    showValue(address.building_complex_name),
    address.room ? `Room ${address.room}` : null,
    address.floor ? `${formatLabel(address.floor)} Floor` : null,
    showValue(address.landmark),
    showValue(address.city),
    showValue(address.pin_code),
  ].filter(Boolean);

  return [...new Set(parts)].join(", ");
};

const maskAccount = (value) => {
  const account = showValue(value);

  if (!account) return null;

  if (account.length <= 4) return "••••";

  return `•••• ${account.slice(-4)}`;
};

/* ---------------- SMALL COMPONENTS ---------------- */

const StatusBadge = ({
  value,
  successLabel = "Verified",
  pendingLabel = "Pending",
}) => {
  const success = getStatus(value);

  return (
    <View
      style={[
        styles.badge,
        success ? styles.badgeSuccess : styles.badgePending,
      ]}
    >
      <View
        style={[
          styles.badgeDot,
          { backgroundColor: success ? "#15803D" : "#D97706" },
        ]}
      />
      <Text
        style={[styles.badgeText, { color: success ? "#15803D" : "#B45309" }]}
      >
        {success ? successLabel : pendingLabel}
      </Text>
    </View>
  );
};

const InfoItem = ({ label, value, fallback = "Not provided" }) => (
  <View style={styles.infoItem}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue} selectable>
      {displayValue(value, fallback)}
    </Text>
  </View>
);

const Section = ({ title, subtitle, isOpen, onPress, children, rightText }) => (
  <View style={styles.section}>
    <TouchableOpacity
      style={styles.sectionHeader}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
    >
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      {rightText ? (
        <Text style={styles.sectionRightText}>{rightText}</Text>
      ) : null}

      <Ionicons
        name={isOpen ? "chevron-up" : "chevron-down"}
        size={18}
        color="#64748B"
      />
    </TouchableOpacity>

    {isOpen && <View style={styles.sectionBody}>{children}</View>}
  </View>
);

const EmptyState = ({ text = "No information available" }) => (
  <Text style={styles.emptyText}>{text}</Text>
);

const DocumentRow = ({ label, path, onPreview }) => {
  const uploaded = Boolean(showValue(path));

  return (
    <View style={styles.documentRow}>
      <View style={styles.documentMain}>
        <Text style={styles.documentName}>{label}</Text>
        <Text
          style={[
            styles.documentStatus,
            { color: uploaded ? "#15803D" : "#94A3B8" },
          ]}
        >
          {uploaded ? "Uploaded" : "Not uploaded"}
        </Text>
      </View>

      {uploaded ? (
        <TouchableOpacity
          style={styles.previewButton}
          onPress={() => onPreview(label, path)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Preview ${label}`}
        >
          <Ionicons name="eye-outline" size={16} color={Colors.primary} />
          <Text style={styles.previewText}>Preview</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.notAvailable}>—</Text>
      )}
    </View>
  );
};

/* ---------------- MAIN SCREEN ---------------- */

const AgentDetailScreen = () => {
  const { getProfile, profile } = useAgentStore();

  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(!profile);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const loadProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setLoadError(false);

      try {
        await getProfile();
      } catch (error) {
        console.error("Failed to load agent profile:", error);
        setLoadError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getProfile],
  );

  useEffect(() => {
    if (!profile) {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, [profile, loadProfile]);

  const toggleSection = (index) => {
    setActive((current) => (current === index ? null : index));
  };

  const personal = profile?.personal_info || {};
  const address = profile?.address || {};
  const documents = profile?.documents || {};
  const vehicle = profile?.vehicle || {};
  const insurance = profile?.health_insurance || {};
  const payment = profile?.payment || {};

  const kit = Array.isArray(profile?.kit) ? profile.kit : [];
  const contacts = Array.isArray(profile?.emergency_contacts)
    ? profile.emergency_contacts
    : [];
  const onboardingSteps = Array.isArray(profile?.onboarding_steps)
    ? profile.onboarding_steps
    : [];

  const imageUri = useMemo(
    () => getProfileImageUri(documents.person_image),
    [documents.person_image],
  );

  const name = showValue(personal.full_name) || "Agent Profile";
  const phone =
    showValue(personal.mobile_no) ||
    showValue(personal.whatsApp_number) ||
    showValue(profile?.mobile_number);

  const addressText = buildAddress(address);

  const assignedKit = kit.filter((item) => getStatus(item.selected)).length;

  const completedSteps = onboardingSteps.filter((step) =>
    getStatus(step.is_completed),
  ).length;

  const totalStars = onboardingSteps.reduce(
    (total, step) => total + (Number(step.stars_earned) || 0),
    0,
  );

  const totalDocuments = [
    documents.aadhaar_front,
    documents.aadhaar_back,
    documents.pan_card,
    documents.driving_licence,
    documents.person_image,
  ].filter((item) => showValue(item)).length;

  const openPreview = (label, path) => {
    const uri = getProfileImageUri(path);

    if (!uri) {
      setPreviewFailed(true);
      setPreview({ label, uri: null });
      return;
    }

    setPreviewFailed(false);
    setPreview({ label, uri });
  };

  const closePreview = () => {
    setPreview(null);
    setPreviewFailed(false);
  };

  /* ---------------- LOADING ---------------- */

  if (loading && !profile) {
    return (
      <GradientScreen>
        <CommonHeader title="My Profile" onBackPress={() => router.back()} />
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.mutedText}>Loading profile...</Text>
        </View>
      </GradientScreen>
    );
  }

  /* ---------------- ERROR / EMPTY ---------------- */

  if (!profile) {
    return (
      <GradientScreen>
        <CommonHeader title="My Profile" onBackPress={() => router.back()} />
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>
            {loadError ? "Couldn't load your profile" : "Profile unavailable"}
          </Text>
          <Text style={styles.mutedText}>
            Please check your connection and try again.
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadProfile()}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </GradientScreen>
    );
  }

  /* ---------------- PROFILE ---------------- */

  return (
    <GradientScreen>
      <CommonHeader title="My Profile" onBackPress={() => router.back()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadProfile(true)}
            tintColor={Colors.primary}
          />
        }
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
              <Text style={styles.avatarInitial}>
                {name.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name} numberOfLines={2}>
              {name}
            </Text>

            {phone ? (
              <Text style={styles.phone} numberOfLines={1}>
                {phone}
              </Text>
            ) : null}

            <View style={styles.badgeRow}>
              <StatusBadge
                value={profile.is_verified}
                successLabel="Verified partner"
                pendingLabel="Verification pending"
              />
            </View>

            <View style={styles.partnerIdRow}>
              <Text style={styles.partnerIdLabel}>Partner ID</Text>
              <Text style={styles.partnerIdValue}>
                {displayValue(profile.id, "—")}
              </Text>
            </View>
          </View>
        </View>

        {/* QUICK OVERVIEW */}

        <View style={styles.overviewCard}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>
              {completedSteps}/{onboardingSteps.length}
            </Text>
            <Text style={styles.overviewLabel}>Steps completed</Text>
          </View>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{totalDocuments}/5</Text>
            <Text style={styles.overviewLabel}>Documents uploaded</Text>
          </View>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{totalStars}</Text>
            <Text style={styles.overviewLabel}>Stars earned</Text>
          </View>
        </View>

        {/* PERSONAL DETAILS */}

        <Section
          title="Personal details"
          subtitle="Basic information"
          isOpen={active === 0}
          onPress={() => toggleSection(0)}
        >
          <View style={styles.infoGrid}>
            <InfoItem label="Full name" value={personal.full_name} />
            <InfoItem label="Date of birth" value={formatDate(personal.DOB)} />
            <InfoItem
              label="Age"
              value={personal.age ? `${personal.age} years` : null}
            />
            <InfoItem label="Gender" value={personal.gender} />
            <InfoItem
              label="Mobile number"
              value={personal.mobile_no || profile.mobile_number}
            />
            <InfoItem
              label="WhatsApp number"
              value={personal.whatsApp_number}
            />
            <InfoItem label="Email" value={personal.email} />
            <InfoItem label="City" value={personal.city || address.city} />
            <InfoItem
              label="Delivery type"
              value={personal.delivery_type
                ?.split(",")
                .map((item) => item.trim())
                .filter(Boolean)
                .join(" · ")}
            />
            <InfoItem
              label="Preferred areas"
              value={formatList(profile.preferred_areas)}
            />
          </View>
        </Section>

        {/* ADDRESS */}

        <Section
          title="Address"
          subtitle="Registered location"
          isOpen={active === 1}
          onPress={() => toggleSection(1)}
        >
          {addressText ? (
            <>
              <Text style={styles.addressText}>{addressText}</Text>

              {showValue(address.latitude) && showValue(address.longitude) ? (
                <Text style={styles.coordinateText}>
                  Coordinates: {address.latitude}, {address.longitude}
                </Text>
              ) : null}
            </>
          ) : (
            <EmptyState text="No registered address available." />
          )}
        </Section>

        {/* DOCUMENTS */}

        <Section
          title="Documents"
          subtitle="Tap Preview to view an uploaded image"
          isOpen={active === 2}
          onPress={() => toggleSection(2)}
          rightText={`${totalDocuments}/5`}
        >
          <View style={styles.documentStatusHeader}>
            <Text style={styles.strongText}>Document verification</Text>
            <StatusBadge
              value={documents.docs_verified}
              successLabel="Verified"
              pendingLabel="Pending"
            />
          </View>

          {[
            ["Aadhaar front", documents.aadhaar_front],
            ["Aadhaar back", documents.aadhaar_back],
            ["PAN card", documents.pan_card],
            ["Driving licence", documents.driving_licence],
            ["Profile photo", documents.person_image],
          ].map(([label, path]) => (
            <DocumentRow
              key={label}
              label={label}
              path={path}
              onPreview={openPreview}
            />
          ))}

          <Text style={styles.noteText}>
            Documents are shown only when their file paths are available.
            Preview requires a valid, accessible image URL.
          </Text>
        </Section>

        {/* VEHICLE */}

        <Section
          title="Vehicle details"
          subtitle="Vehicle and registration"
          isOpen={active === 3}
          onPress={() => toggleSection(3)}
          rightText={
            getStatus(vehicle.vehicle_verified) ? "Verified" : "Pending"
          }
        >
          {Object.values(vehicle).every(
            (value) => value == null || value === "",
          ) ? (
            <EmptyState text="No vehicle details added." />
          ) : (
            <>
              <View style={styles.infoGrid}>
                <InfoItem label="Vehicle type" value={vehicle.vehicle_type} />
                <InfoItem label="Model" value={vehicle.model} />
                <InfoItem label="Color" value={vehicle.color} />
                <InfoItem
                  label="Manufacture year"
                  value={vehicle.manufacture_year}
                />
                <InfoItem
                  label="Licence plate"
                  value={vehicle.licence_plate_number}
                />
                <InfoItem
                  label="Registration number"
                  value={vehicle.registration_num}
                />
                <InfoItem label="Owner name" value={vehicle.owner_name} />
                <InfoItem
                  label="Insurance details"
                  value={vehicle.vehicle_insurance_details}
                />
              </View>

              <View style={styles.inlineStatus}>
                <Text style={styles.strongText}>Vehicle verification</Text>
                <StatusBadge value={vehicle.vehicle_verified} />
              </View>
            </>
          )}
        </Section>

        {/* DELIVERY KIT */}

        <Section
          title="Delivery kit"
          subtitle="Assigned equipment"
          isOpen={active === 4}
          onPress={() => toggleSection(4)}
          rightText={`${assignedKit}/${kit.length}`}
        >
          {kit.length === 0 ? (
            <EmptyState text="No delivery kit assigned." />
          ) : (
            kit.map((item, index) => {
              const assigned = getStatus(item.selected);

              return (
                <View
                  key={item.id ?? `${item.type}-${index}`}
                  style={styles.kitItem}
                >
                  <View style={styles.kitInfo}>
                    <Text style={styles.kitName}>
                      {formatLabel(item.type) || "Kit item"}
                    </Text>
                    <Text style={styles.kitSize}>
                      Size: {displayValue(item.size, "Not applicable")}
                    </Text>
                  </View>

                  <StatusBadge
                    value={assigned}
                    successLabel="Assigned"
                    pendingLabel="Not assigned"
                  />
                </View>
              );
            })
          )}
        </Section>

        {/* EMERGENCY CONTACTS */}

        <Section
          title="Emergency contacts"
          subtitle="People to contact in an emergency"
          isOpen={active === 5}
          onPress={() => toggleSection(5)}
          rightText={String(contacts.length)}
        >
          {contacts.length === 0 ? (
            <EmptyState text="No emergency contacts added." />
          ) : (
            contacts.map((contact, index) => (
              <View key={contact.id ?? index} style={styles.contactItem}>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>
                    {displayValue(contact.name)}
                  </Text>
                  <Text style={styles.contactRelation}>
                    {displayValue(contact.relation, "Relation not provided")}
                  </Text>
                  <Text style={styles.contactNumber}>
                    {displayValue(contact.contact_number)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </Section>

        {/* PAYMENT */}

        <Section
          title="Bank & payment"
          subtitle="Payout information"
          isOpen={active === 6}
          onPress={() => toggleSection(6)}
        >
          <View style={styles.infoGrid}>
            <InfoItem
              label="Account holder"
              value={payment.account_holder_name}
            />
            <InfoItem
              label="Account number"
              value={maskAccount(payment.account_number)}
            />
            <InfoItem label="IFSC code" value={payment.ifsc_code} />
            <InfoItem
              label="Payout frequency"
              value={formatLabel(payment.payout_period)}
            />
          </View>

          <Text style={styles.noteText}>
            Bank account numbers are masked for privacy.
          </Text>
        </Section>

        {/* HEALTH INSURANCE */}

        <Section
          title="Health insurance"
          subtitle="Insurance and health declaration"
          isOpen={active === 7}
          onPress={() => toggleSection(7)}
          rightText={
            getStatus(profile.is_health_insurance_filled)
              ? "Completed"
              : "Incomplete"
          }
        >
          {!Object.keys(insurance).length ? (
            <EmptyState text="No health insurance details available." />
          ) : (
            <>
              <View style={styles.inlineStatus}>
                <Text style={styles.strongText}>Form status</Text>
                <StatusBadge
                  value={profile.is_health_insurance_filled}
                  successLabel="Completed"
                  pendingLabel="Incomplete"
                />
              </View>

              <View style={styles.infoGrid}>
                <InfoItem label="Full name" value={insurance.full_name} />
                <InfoItem
                  label="Date of birth"
                  value={formatDate(insurance.date_of_birth)}
                />
                <InfoItem
                  label="Age"
                  value={insurance.age ? `${insurance.age} years` : null}
                />
                <InfoItem label="Gender" value={insurance.gender} />
                <InfoItem
                  label="Mobile number"
                  value={insurance.mobile_number}
                />
                <InfoItem label="PIN code" value={insurance.pin_code} />
                <InfoItem
                  label="Pre-existing disease"
                  value={
                    insurance.has_pre_existing_disease == null
                      ? null
                      : getStatus(insurance.has_pre_existing_disease)
                        ? "Yes"
                        : "No"
                  }
                />
                <InfoItem
                  label="Surgery history"
                  value={
                    insurance.has_surgery == null
                      ? null
                      : getStatus(insurance.has_surgery)
                        ? "Yes"
                        : "No"
                  }
                />
                <InfoItem
                  label="Disability"
                  value={
                    insurance.is_handicapped == null
                      ? null
                      : getStatus(insurance.is_handicapped)
                        ? "Yes"
                        : "No"
                  }
                />
                <InfoItem
                  label="Disease declaration"
                  value={formatList(insurance.diseases)}
                />
                <InfoItem
                  label="Surgery details"
                  value={insurance.surgery_details}
                />
              </View>

              {Array.isArray(insurance.nominees) &&
              insurance.nominees.length > 0 ? (
                <View style={styles.nomineeBlock}>
                  <Text style={styles.strongText}>Nominees</Text>

                  {insurance.nominees.map((nominee, index) => (
                    <View key={nominee?.id ?? index} style={styles.nomineeItem}>
                      <Text style={styles.contactName}>
                        {displayValue(
                          nominee?.full_name || nominee?.name,
                          `Nominee ${index + 1}`,
                        )}
                      </Text>
                      <Text style={styles.contactRelation}>
                        {displayValue(
                          nominee?.relation,
                          "Relation not provided",
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </Section>

        {/* ONBOARDING */}

        <Section
          title="Onboarding progress"
          subtitle="Registration milestones"
          isOpen={active === 8}
          onPress={() => toggleSection(8)}
          rightText={`${completedSteps}/${onboardingSteps.length}`}
        >
          <View style={styles.onboardingSummary}>
            <Text style={styles.onboardingValue}>
              {completedSteps}/{onboardingSteps.length}
            </Text>
            <Text style={styles.onboardingCaption}>Completed steps</Text>
          </View>

          {onboardingSteps.length === 0 ? (
            <EmptyState text="No onboarding steps available." />
          ) : (
            onboardingSteps.map((step, index) => {
              const completed = getStatus(step.is_completed);

              return (
                <View
                  key={step.step_name ?? index}
                  style={styles.onboardingItem}
                >
                  <View style={styles.onboardingInfo}>
                    <Text style={styles.onboardingName}>
                      {formatLabel(step.step_name)}
                    </Text>
                    <Text style={styles.onboardingStars}>
                      {Number(step.stars_earned) || 0} stars earned
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.onboardingState,
                      { color: completed ? "#15803D" : "#D97706" },
                    ]}
                  >
                    {completed ? "Completed" : "Pending"}
                  </Text>
                </View>
              );
            })
          )}
        </Section>

        {/* ACCOUNT OVERVIEW */}

        <Section
          title="Account overview"
          subtitle="Account and policy status"
          isOpen={active === 9}
          onPress={() => toggleSection(9)}
        >
          <View style={styles.infoGrid}>
            <InfoItem label="Partner ID" value={profile.id} />
            <InfoItem
              label="Profile created"
              value={formatDate(profile.created_at)}
            />
            <InfoItem
              label="Account status"
              value={getStatus(profile.is_online) ? "Online" : "Offline"}
            />
            <InfoItem
              label="Onboarding"
              value={
                getStatus(profile.onboarding_completed)
                  ? "Completed"
                  : "Incomplete"
              }
            />
            <InfoItem
              label="Preferred areas"
              value={formatList(profile.preferred_areas)}
            />
            <InfoItem
              label="Terms accepted"
              value={
                profile.terms_accepted == null
                  ? null
                  : getStatus(profile.terms_accepted)
                    ? "Yes"
                    : "No"
              }
            />
            <InfoItem
              label="Insurance required"
              value={
                personal.is_insurance_required == null
                  ? null
                  : getStatus(personal.is_insurance_required)
                    ? "Yes"
                    : "No"
              }
            />
            <InfoItem
              label="Insurance company"
              value={personal.insurance_company}
            />
          </View>
        </Section>

        <Text style={styles.footer}>
          Keep your profile and verification details up to date.
        </Text>
      </ScrollView>

      {/* DOCUMENT IMAGE PREVIEW */}

      <Modal
        visible={Boolean(preview)}
        transparent
        animationType="fade"
        onRequestClose={closePreview}
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.previewModal}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle} numberOfLines={2}>
                {preview?.label || "Document preview"}
              </Text>

              <TouchableOpacity
                onPress={closePreview}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close document preview"
              >
                <Ionicons name="close" size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>

            <View style={styles.previewImageContainer}>
              {preview?.uri && !previewFailed ? (
                <Image
                  source={{ uri: preview.uri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                  onError={() => setPreviewFailed(true)}
                />
              ) : (
                <View style={styles.previewError}>
                  <Ionicons name="image-outline" size={38} color="#94A3B8" />
                  <Text style={styles.previewErrorText}>
                    Document preview unavailable
                  </Text>
                  <Text style={styles.previewErrorSubtext}>
                    Check the file URL, server access, and image format.
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },

  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },

  mutedText: {
    color: "#7B8794",
    fontSize: fs(13),
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },

  errorTitle: {
    fontSize: fs(18),
    fontWeight: "700",
    color: "#18251D",
    textAlign: "center",
  },

  retryButton: {
    marginTop: 18,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: Colors.primary,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: fs(13),
    fontWeight: "700",
  },

  /* Profile summary */

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E8EEE9",
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#EAF5ED",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
  },

  avatarInitial: {
    color: Colors.primary,
    fontSize: fs(26),
    fontWeight: "700",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },

  name: {
    fontSize: fs(17),
    lineHeight: 22,
    fontWeight: "700",
    color: "#18251D",
  },

  phone: {
    fontSize: fs(12),
    color: "#64748B",
    marginTop: 3,
  },

  badgeRow: {
    flexDirection: "row",
    marginTop: 7,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },

  badgeSuccess: {
    backgroundColor: "#EAF7EF",
  },

  badgePending: {
    backgroundColor: "#FFF5E5",
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  badgeText: {
    fontSize: fs(10),
    fontWeight: "700",
  },

  partnerIdRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
    flexWrap: "wrap",
  },

  partnerIdLabel: {
    color: "#7B8794",
    fontSize: fs(11),
  },

  partnerIdValue: {
    color: "#29372E",
    fontSize: fs(12),
    fontWeight: "700",
  },

  /* Overview */

  overviewCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 5,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E8EEE9",
  },

  overviewItem: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 2,
  },

  overviewValue: {
    color: "#203B2A",
    fontSize: fs(17),
    fontWeight: "700",
  },

  overviewLabel: {
    color: "#7B8794",
    fontSize: fs(10),
    marginTop: 4,
    textAlign: "center",
  },

  overviewDivider: {
    width: StyleSheet.hairlineWidth,
    height: 31,
    backgroundColor: "#E2E8E3",
  },

  /* Sections */

  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: "#E8EEE9",
    overflow: "hidden",
  },

  sectionHeader: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 10,
  },

  sectionHeading: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: fs(13),
    fontWeight: "700",
    color: "#26362B",
  },

  sectionSubtitle: {
    fontSize: fs(10),
    lineHeight: 15,
    color: "#87928A",
    marginTop: 3,
  },

  sectionRightText: {
    fontSize: fs(10),
    color: "#64748B",
    fontWeight: "600",
  },

  sectionBody: {
    paddingHorizontal: 13,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E8EDE9",
  },

  /* Information grid */

  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },

  infoItem: {
    width: "50%",
    paddingHorizontal: 7,
    paddingVertical: 8,
    marginBottom: 1,
  },

  infoLabel: {
    fontSize: fs(10),
    fontWeight: "500",
    color: "#89958D",
    marginBottom: 4,
  },

  infoValue: {
    fontSize: fs(12),
    lineHeight: 17,
    fontWeight: "600",
    color: "#29372E",
  },

  emptyText: {
    color: "#87928A",
    fontSize: fs(12),
    lineHeight: 18,
    paddingVertical: 7,
  },

  /* Address */

  addressText: {
    fontSize: fs(13),
    lineHeight: 21,
    fontWeight: "500",
    color: "#29372E",
  },

  coordinateText: {
    fontSize: fs(10),
    lineHeight: 16,
    color: "#87928A",
    marginTop: 7,
  },

  /* Documents */

  documentStatusHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingVertical: 8,
    marginBottom: 2,
  },

  strongText: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#344238",
  },

  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EDF1EE",
    gap: 8,
  },

  documentMain: {
    flex: 1,
  },

  documentName: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#344238",
  },

  documentStatus: {
    fontSize: fs(10),
    marginTop: 4,
  },

  previewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: "#EDF7F0",
  },

  previewText: {
    color: Colors.primary,
    fontSize: fs(11),
    fontWeight: "700",
  },

  notAvailable: {
    color: "#94A3B8",
    fontSize: fs(13),
    paddingHorizontal: 8,
  },

  noteText: {
    color: "#87928A",
    fontSize: fs(10),
    lineHeight: 15,
    marginTop: 9,
  },

  /* Vehicle status */

  inlineStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 9,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E8EDE9",
  },

  /* Kit */

  kitItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EDF1EE",
  },

  kitInfo: {
    flex: 1,
  },

  kitName: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#29372E",
  },

  kitSize: {
    fontSize: fs(10),
    color: "#87928A",
    marginTop: 4,
  },

  /* Emergency contacts */

  contactItem: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EDF1EE",
  },

  contactInfo: {
    flex: 1,
  },

  contactName: {
    fontSize: fs(12),
    fontWeight: "700",
    color: "#29372E",
  },

  contactRelation: {
    fontSize: fs(11),
    color: "#87928A",
    marginTop: 3,
  },

  contactNumber: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#475569",
    marginTop: 5,
  },

  /* Health insurance nominees */

  nomineeBlock: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E8EDE9",
  },

  nomineeItem: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#EDF1EE",
  },

  /* Onboarding */

  onboardingSummary: {
    paddingVertical: 9,
    marginBottom: 5,
  },

  onboardingValue: {
    color: "#203B2A",
    fontSize: fs(19),
    fontWeight: "700",
  },

  onboardingCaption: {
    color: "#87928A",
    fontSize: fs(10),
    marginTop: 3,
  },

  onboardingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#EDF1EE",
  },

  onboardingInfo: {
    flex: 1,
  },

  onboardingName: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#29372E",
  },

  onboardingStars: {
    fontSize: fs(10),
    color: "#87928A",
    marginTop: 4,
  },

  onboardingState: {
    fontSize: fs(10),
    fontWeight: "700",
  },

  /* Footer */

  footer: {
    textAlign: "center",
    fontSize: fs(10),
    lineHeight: 16,
    color: "#97A199",
    paddingHorizontal: 16,
    paddingTop: 5,
    paddingBottom: 8,
  },

  /* Document preview modal */

  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
    backgroundColor: "rgba(0,0,0,0.72)",
  },

  previewModal: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
  },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 15,
    paddingRight: 8,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },

  previewTitle: {
    flex: 1,
    fontSize: fs(14),
    fontWeight: "700",
    color: "#1F2937",
  },

  closeButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },

  previewImageContainer: {
    minHeight: 280,
    height: 430,
    maxHeight: "80%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },

  previewImage: {
    width: "100%",
    height: "100%",
  },

  previewError: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  previewErrorText: {
    color: "#334155",
    fontSize: fs(13),
    fontWeight: "700",
    textAlign: "center",
    marginTop: 10,
  },

  previewErrorSubtext: {
    color: "#64748B",
    fontSize: fs(11),
    lineHeight: 17,
    textAlign: "center",
    marginTop: 5,
  },
});
