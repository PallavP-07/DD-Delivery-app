import React, { memo, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
  Linking,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

import { Colors, Spacing, fontStyle } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { helpData } from "../../src/lib/FaqData";
import { fs } from "../../src/utils/scale";

const SUPPORT_NUMBER = "+919999999999";

const HELP_MENU = [
  {
    key: "help-center",
    title: "Help Center",
    subtitle:
      "Get quick answers for delivery, earnings, shifts, and app issues.",
    nextScreen: "topics",
  },
  {
    key: "share-feedback",
    title: "Share Feedback",
    subtitle:
      "Tell us what went wrong or what we should improve in the rider app.",
    nextScreen: "feedback",
  },
];

const HELP_TOPICS = [
  {
    key: "Getting Started",
    title: "Getting Started",
    subtitle: "Joining help, onboarding, and first-day questions.",
  },
  {
    key: "Orders & Deliveries",
    title: "Orders & Deliveries",
    subtitle: "Pickup, drop, delay, and delivery flow help.",
  },
  {
    key: "Earnings & Payments",
    title: "Earnings & Payments",
    subtitle: "Wallet, incentives, settlements, and payment issues.",
  },
  {
    key: "Gigs & Working Hours",
    title: "Gigs & Working Hours",
    subtitle: "Shifts, active hours, and slot-related support.",
  },
  {
    key: "App Issues",
    title: "App Issues",
    subtitle: "GPS problems, crashes, updates, and login errors.",
  },
  {
    key: "Account & Profile",
    title: "Account & Profile",
    subtitle: "Profile updates, documents, and account access.",
  },
  {
    key: "Support",
    title: "Support",
    subtitle: "Contact rider support for urgent help.",
  },
];

const INITIAL_ERRORS = {
  contact: "",
  feedback: "",
  rating: "",
};

const FeedbackField = memo(function FeedbackField({
  label,
  placeholder,
  value,
  onChangeText,
  multiline = false,
  keyboardType = "default",
  error,
  maxLength,
  onClearError,
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={(text) => {
          onChangeText(text);
          if (error && onClearError) onClearError();
        }}
        placeholder={placeholder}
        placeholderTextColor="#98A2B3"
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={multiline ? "sentences" : "none"}
        autoCorrect={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          !!error && styles.inputError,
        ]}
        maxLength={maxLength}
        returnKeyType={multiline ? "default" : "done"}
        blurOnSubmit={!multiline}
      />

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      {multiline && (
        <Text style={styles.helperText}>{value.trim().length}/500</Text>
      )}
    </View>
  );
});

export default function HelpSupport() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const isWide = width >= 1024;
  const cardWidth = isTablet ? "48.8%" : "100%";

  const [screen, setScreen] = useState("menu");
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [activeFAQ, setActiveFAQ] = useState(null);

  const [contact, setContact] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState(INITIAL_ERRORS);

  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setActiveFAQ(null);
  }, [selectedTopic]);

  useEffect(() => {
    if (screen !== "feedback") {
      setErrors(INITIAL_ERRORS);
    }
  }, [screen]);

  const topicData = useMemo(() => {
    return helpData?.[selectedTopic] || {};
  }, [selectedTopic]);

  const sanitizeText = (text = "") => text.replace(/\s+/g, " ").trim();

  const isValidEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const isValidPhone = (value) => {
    const numeric = value.replace(/\D/g, "");
    return numeric.length >= 10 && numeric.length <= 15;
  };

  const validateFeedback = () => {
    const nextErrors = { ...INITIAL_ERRORS };
    const cleanContact = sanitizeText(contact);
    const cleanFeedback = sanitizeText(feedback);

    if (!cleanContact) {
      nextErrors.contact = "Please enter your phone number or email address.";
    } else if (!isValidEmail(cleanContact) && !isValidPhone(cleanContact)) {
      nextErrors.contact =
        "Enter a valid phone number or a valid email address.";
    }

    if (!cleanFeedback) {
      nextErrors.feedback = "Please write your feedback.";
    } else if (cleanFeedback.length < 10) {
      nextErrors.feedback =
        "Please add more details so we can understand the issue clearly.";
    } else if (cleanFeedback.length > 500) {
      nextErrors.feedback = "Please keep your feedback within 500 characters.";
    }

    if (!rating) {
      nextErrors.rating = "Please rate your experience.";
    }

    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      return { ...prev, [field]: "" };
    });
  };

  const resetFeedbackForm = () => {
    setContact("");
    setFeedback("");
    setRating(0);
    setErrors(INITIAL_ERRORS);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));

      if (screen === "faq") {
        setActiveFAQ(null);
      }

      Toast.show({
        type: "success",
        text1: "Updated",
        text2: "Support information refreshed successfully.",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Refresh failed",
        text2: "Please try again.",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleCallSupport = async () => {
    const url = `tel:${SUPPORT_NUMBER}`;

    try {
      const supported = await Linking.canOpenURL(url);

      if (!supported) {
        Toast.show({
          type: "error",
          text1: "Call not supported",
          text2: "Your device could not open the phone dialer.",
        });
        return;
      }

      await Linking.openURL(url);
    } catch {
      Toast.show({
        type: "error",
        text1: "Unable to make call",
        text2: "Please try again in a moment.",
      });
    }
  };

  const handleFeedbackSubmit = async () => {
    if (submitting) return;
    if (!validateFeedback()) return;

    setSubmitting(true);
    try {
      // Keep your existing feedback API call here.
      // await submitFeedbackApi({
      //   contact: sanitizeText(contact),
      //   feedback: sanitizeText(feedback),
      //   rating,
      // });

      await new Promise((resolve) => setTimeout(resolve, 700));

      Toast.show({
        type: "success",
        text1: "Feedback sent",
        text2: "Thank you for sharing your experience.",
      });

      resetFeedbackForm();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to send feedback",
        text2:
          error?.response?.data?.message ||
          error?.message ||
          "Please try again shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (screen === "menu") {
      router.back();
      return;
    }

    if (screen === "topics" || screen === "feedback") {
      setScreen("menu");
      return;
    }

    if (screen === "faq" || screen === "gigs") {
      setScreen("topics");
      return;
    }

    setScreen("menu");
  };

  const openTopic = (item) => {
    setSelectedTopic(item.title);
    setScreen(item.title === "Gigs & Working Hours" ? "gigs" : "faq");
  };

  const getRatingLabel = () => {
    if (rating === 1) return "Very poor";
    if (rating === 2) return "Poor";
    if (rating === 3) return "Average";
    if (rating === 4) return "Good";
    if (rating === 5) return "Excellent";
    return "Select a rating";
  };

  const renderHeaderBlock = (title, subtitle) => (
    <View style={styles.headerBlock}>
      <Text style={styles.headerTitle}>{title}</Text>
      <Text style={styles.headerSubtitle}>{subtitle}</Text>
    </View>
  );

  const renderSupportCard = () => (
    <TouchableOpacity
      style={styles.supportCard}
      activeOpacity={0.9}
      onPress={handleCallSupport}
    >
      <View style={styles.supportCardLeft}>
        <Text style={styles.supportLabel}>Delivery Partner Support</Text>
        <Text style={styles.supportNumber}>{SUPPORT_NUMBER}</Text>
        <Text style={styles.supportHint}>Tap to call support</Text>
      </View>

      <Text style={styles.supportAction}>Call</Text>
    </TouchableOpacity>
  );

  const renderMenu = () => (
    <View>
      {renderHeaderBlock(
        "Help & Support",
        "Quick support for delivery partners, app issues, and payout-related questions.",
      )}

      {renderSupportCard()}

      <View style={styles.cardGrid}>
        {HELP_MENU.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.menuCard, { width: cardWidth }]}
            activeOpacity={0.88}
            onPress={() => setScreen(item.nextScreen)}
          >
            <Text style={styles.menuCardTitle}>{item.title}</Text>
            <Text style={styles.menuCardSubtitle}>{item.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Need fast help during delivery?</Text>
        <Text style={styles.infoText}>
          Use the Help Center for order delays, customer issues, shift timing,
          app problems, and earnings-related questions.
        </Text>
      </View>
    </View>
  );

  const renderTopics = () => (
    <View>
      {renderHeaderBlock(
        "Help Topics",
        "Choose the topic that best matches your problem.",
      )}

      {renderSupportCard()}

      <View style={styles.cardGrid}>
        {HELP_TOPICS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.menuCard, { width: cardWidth }]}
            activeOpacity={0.88}
            onPress={() => openTopic(item)}
          >
            <Text style={styles.menuCardTitle}>{item.title}</Text>
            <Text style={styles.menuCardSubtitle}>{item.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderFAQ = () => {
    const quickFixes = topicData?.quickFixes || [];
    const faqs = topicData?.faqs || [];

    return (
      <View>
        {renderHeaderBlock(
          selectedTopic || "Help Topic",
          "Helpful steps and common answers for delivery partners.",
        )}

        {renderSupportCard()}

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Quick checks</Text>

          {quickFixes.length ? (
            quickFixes.map((item, index) => (
              <View key={`${item}-${index}`} style={styles.listRow}>
                <Text style={styles.listBullet}>•</Text>
                <Text style={styles.listText}>{item}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>
              No quick checks are available for this topic right now.
            </Text>
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>FAQs</Text>

          {faqs.length ? (
            faqs.map((item, index) => {
              const open = activeFAQ === index;

              return (
                <View key={`${item.q}-${index}`} style={styles.faqItem}>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => setActiveFAQ(open ? null : index)}
                  >
                    <View style={styles.faqHead}>
                      <Text style={styles.faqQuestion}>{item.q}</Text>
                      <Text style={styles.faqToggle}>
                        {open ? "Hide" : "View"}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {open && <Text style={styles.faqAnswer}>{item.a}</Text>}
                </View>
              );
            })
          ) : (
            <Text style={styles.emptyText}>
              FAQs will appear here when available.
            </Text>
          )}
        </View>
      </View>
    );
  };

  const renderGigs = () => (
    <View>
      {renderHeaderBlock(
        "Gigs & Working Hours",
        "Understand your slots, active time, and support guidance for shifts.",
      )}

      {renderSupportCard()}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Important information</Text>

        <View style={styles.listRow}>
          <Text style={styles.listBullet}>•</Text>
          <Text style={styles.listText}>
            Gigs are scheduled work slots where you may receive more delivery
            opportunities.
          </Text>
        </View>

        <View style={styles.listRow}>
          <Text style={styles.listBullet}>•</Text>
          <Text style={styles.listText}>
            Stay online and available during your selected hours to avoid
            missing orders.
          </Text>
        </View>

        <View style={styles.listRow}>
          <Text style={styles.listBullet}>•</Text>
          <Text style={styles.listText}>
            Keep GPS, internet, and battery stable while working for smoother
            order flow.
          </Text>
        </View>

        <View style={styles.listRow}>
          <Text style={styles.listBullet}>•</Text>
          <Text style={styles.listText}>
            Contact support if your shift timing, zone, or availability looks
            incorrect.
          </Text>
        </View>
      </View>
    </View>
  );

  const renderFeedback = () => (
    <View>
      {renderHeaderBlock(
        "Share Feedback",
        "Report issues, share suggestions, or tell us about your rider app experience.",
      )}

      {renderSupportCard()}

      <View style={styles.formCard}>
        <FeedbackField
          label="Phone number or email"
          placeholder="Enter phone number or email"
          value={contact}
          onChangeText={setContact}
          keyboardType="email-address"
          error={errors.contact}
          onClearError={() => clearFieldError("contact")}
        />

        <FeedbackField
          label="Your feedback"
          placeholder="Write your feedback here"
          value={feedback}
          onChangeText={setFeedback}
          multiline
          maxLength={500}
          error={errors.feedback}
          onClearError={() => clearFieldError("feedback")}
        />

        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Rate your experience</Text>

          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((item) => (
              <TouchableOpacity
                key={item}
                activeOpacity={0.85}
                onPress={() => {
                  setRating(item);
                  clearFieldError("rating");
                }}
                style={styles.starButton}
              >
                <Ionicons
                  name={item <= rating ? "star" : "star-outline"}
                  size={30}
                  color={item <= rating ? "#F5B301" : "#D0D5DD"}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.ratingLabel}>{getRatingLabel()}</Text>
          {!!errors.rating && (
            <Text style={styles.errorText}>{errors.rating}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          activeOpacity={0.9}
          onPress={handleFeedbackSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Send Feedback</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <GradientScreen>
      <CommonHeader title="Help & Support" onBackPress={handleBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingHorizontal: isWide ? 32 : isTablet ? 24 : Spacing.lg,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
              progressViewOffset={8}
            />
          }
        >
          <View style={[styles.contentWrap, isWide && styles.contentWrapWide]}>
            {screen === "menu" && renderMenu()}
            {screen === "topics" && renderTopics()}
            {screen === "faq" && renderFAQ()}
            {screen === "gigs" && renderGigs()}
            {screen === "feedback" && renderFeedback()}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    paddingTop: 12,
    paddingBottom: 32,
    flexGrow: 1,
  },

  contentWrap: {
    width: "100%",
    alignSelf: "center",
    maxWidth: 760,
  },

  contentWrapWide: {
    maxWidth: 880,
  },

  headerBlock: {
    marginBottom: 14,
  },

  headerTitle: {
    fontSize: fs(24),
    lineHeight: 30,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    marginBottom: 6,
  },

  headerSubtitle: {
    fontSize: fs(14),
    lineHeight: 20,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  supportCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: "#EAECEF",
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  supportCardLeft: {
    flex: 1,
    paddingRight: 12,
  },

  supportLabel: {
    fontSize: fs(12),
    lineHeight: 16,
    color: "#667085",
    fontFamily: fontStyle.medium,
    marginBottom: 4,
  },

  supportNumber: {
    fontSize: fs(18),
    lineHeight: 24,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    marginBottom: 2,
  },

  supportHint: {
    fontSize: fs(12),
    lineHeight: 16,
    color: "#98A2B3",
    fontFamily: fontStyle.regular,
  },

  supportAction: {
    fontSize: fs(14),
    lineHeight: 18,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAECEF",
    marginBottom: 12,
  },

  menuCardTitle: {
    fontSize: fs(16),
    lineHeight: 22,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    marginBottom: 6,
  },

  menuCardSubtitle: {
    fontSize: fs(13),
    lineHeight: 19,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAECEF",
    marginTop: 2,
  },

  infoTitle: {
    fontSize: fs(15),
    lineHeight: 20,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    marginBottom: 6,
  },

  infoText: {
    fontSize: fs(14),
    lineHeight: 21,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAECEF",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: fs(16),
    lineHeight: 22,
    color: "#111827",
    fontFamily: fontStyle.semiBold,
    marginBottom: 12,
  },

  listRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },

  listBullet: {
    width: 16,
    fontSize: fs(16),
    lineHeight: 22,
    color: Colors.primary,
    fontFamily: fontStyle.semiBold,
  },

  listText: {
    flex: 1,
    fontSize: fs(14),
    lineHeight: 21,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  faqItem: {
    borderTopWidth: 1,
    borderTopColor: "#F2F4F7",
    paddingVertical: 14,
  },

  faqHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  faqQuestion: {
    flex: 1,
    paddingRight: 12,
    fontSize: fs(15),
    lineHeight: 21,
    color: "#111827",
    fontFamily: fontStyle.medium,
  },

  faqToggle: {
    fontSize: fs(13),
    lineHeight: 18,
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },

  faqAnswer: {
    marginTop: 10,
    fontSize: fs(14),
    lineHeight: 21,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  emptyText: {
    fontSize: fs(14),
    lineHeight: 21,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAECEF",
  },

  fieldWrap: {
    marginBottom: 14,
  },

  fieldLabel: {
    fontSize: fs(13),
    lineHeight: 18,
    color: "#344054",
    fontFamily: fontStyle.medium,
    marginBottom: 8,
  },

  input: {
    minHeight: 52,
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    fontSize: fs(14),
    color: "#111827",
    fontFamily: fontStyle.regular,
    ...(Platform.OS === "android" ? { paddingVertical: 0 } : null),
  },

  inputMultiline: {
    minHeight: 130,
    paddingTop: 14,
    paddingBottom: 12,
  },

  inputError: {
    borderColor: "#F04438",
    backgroundColor: "#FFF7F7",
  },

  helperText: {
    marginTop: 6,
    fontSize: fs(12),
    lineHeight: 16,
    color: "#98A2B3",
    fontFamily: fontStyle.regular,
    textAlign: "right",
  },

  errorText: {
    marginTop: 6,
    fontSize: fs(12),
    lineHeight: 16,
    color: "#D92D20",
    fontFamily: fontStyle.medium,
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },

  starButton: {
    paddingVertical: 4,
  },

  ratingLabel: {
    marginTop: 8,
    fontSize: fs(12),
    lineHeight: 16,
    color: "#667085",
    fontFamily: fontStyle.regular,
  },

  submitButton: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },

  submitButtonDisabled: {
    opacity: 0.7,
  },

  submitButtonText: {
    fontSize: fs(15),
    lineHeight: 20,
    color: "#FFFFFF",
    fontFamily: fontStyle.semiBold,
  },
});
