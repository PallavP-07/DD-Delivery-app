import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";

import { Colors, Spacing, Typography, fontStyle } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { helpData } from "../../src/lib/FaqData";

/* ---------------- DATA ---------------- */

const helpMenu = ["Help Center", "Share Feedback"];

const helpTopics = [
  "Getting Started",
  "Orders & Deliveries",
  "Earnings & Payments",
  "Gigs & Working Hours",
  "App Issues",
  "Account & Profile",
  "Support",
];

/* ---------------- COMPONENT ---------------- */

export default function HelpSupport() {
  const [screen, setScreen] = useState("menu");
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [activeFAQ, setActiveFAQ] = useState(null);

  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState({});

  /* ---------------- EFFECT ---------------- */

  useEffect(() => {
    setActiveFAQ(null);
  }, [selectedTopic]);

  /* ---------------- HANDLERS ---------------- */

  const validateFeedback = () => {
    const err = {};
    if (!email.trim()) err.email = "Required";
    if (!feedback.trim()) err.feedback = "Required";
    if (!rating) err.rating = "Rate your experience";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleFeedbackSubmit = async () => {
    if (!validateFeedback()) return;

    try {
      Toast.show({
        type: "success",
        text1: "Feedback submitted",
      });

      setEmail("");
      setFeedback("");
      setRating(0);
    } catch {
      Toast.show({ type: "error", text1: "Failed" });
    }
  };

  /* ---------------- UI PARTS ---------------- */

  const InputBox = ({ label, value, onChangeText, multiline }) => (
    <View style={styles.inputBox}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        style={[
          styles.input,
          multiline && { height: 100, textAlignVertical: "top" },
        ]}
      />
    </View>
  );

  const renderMenu = () => (
    <View>
      {helpMenu.map((item) => (
        <TouchableOpacity
          key={item}
          style={styles.card}
          onPress={() =>
            setScreen(item === "Help Center" ? "topics" : "feedback")
          }
        >
          <Text style={styles.cardText}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderTopics = () => (
    <View>
      {helpTopics.map((item) => (
        <TouchableOpacity
          key={item}
          style={styles.card}
          onPress={() => {
            setSelectedTopic(item);
            setScreen(item === "Gigs & Working Hours" ? "gigs" : "faq");
          }}
        >
          <Text style={styles.cardText}>{item}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFAQ = () => {
    const topicData = helpData[selectedTopic] || {};

    return (
      <View>
        {/* QUICK ACTIONS */}
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickBtn}>
            <Text>📞 Call Support</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickBtn}>
            <Text>🚨 Emergency</Text>
          </TouchableOpacity>
        </View>

        {/* QUICK FIX */}
        <Text style={styles.sectionTitle}>Quick Fix</Text>
        {topicData.quickFixes?.map((item, i) => (
          <Text key={i} style={styles.answer}>
            • {item}
          </Text>
        ))}

        {/* FAQ */}
        <Text style={styles.sectionTitle}>FAQs</Text>

        {topicData.faqs?.map((item, index) => {
          const open = activeFAQ === index;

          return (
            <View key={index} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.row}
                onPress={() => setActiveFAQ(open ? null : index)}
              >
                <Text style={styles.question}>{item.q}</Text>

                <Ionicons
                  name={open ? "chevron-up" : "chevron-down"}
                  size={18}
                />
              </TouchableOpacity>

              {open && <Text style={styles.answer}>{item.a}</Text>}
            </View>
          );
        })}
      </View>
    );
  };

  const renderGigs = () => (
    <View>
      <Text style={styles.sectionTitle}>Gigs & Working Hours</Text>

      <Text style={styles.answer}>
        Gigs are working time slots where you receive more delivery orders.
      </Text>

      <Text style={styles.answer}>
        Stay active during your slot to maximize earnings.
      </Text>
    </View>
  );

  const renderFeedback = () => (
    <View style={styles.feedbackCard}>
      <Text style={styles.feedbackTitle}>Share Your Feedback With Us</Text>

      <InputBox label="Email / Phone" value={email} onChangeText={setEmail} />
      {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

      <InputBox
        label="Share feedback"
        value={feedback}
        onChangeText={setFeedback}
        multiline
      />
      {errors.feedback && (
        <Text style={styles.errorText}>{errors.feedback}</Text>
      )}

      <Text style={styles.rateTitle}>Rate your Experience</Text>

      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <TouchableOpacity key={i} onPress={() => setRating(i)}>
            <Ionicons
              name={i <= rating ? "star" : "star-outline"}
              size={30}
              color={i <= rating ? Colors.primary : "#ccc"}
            />
          </TouchableOpacity>
        ))}
      </View>

      {errors.rating && <Text style={styles.errorText}>{errors.rating}</Text>}

      <TouchableOpacity style={styles.submitBtn} onPress={handleFeedbackSubmit}>
        <Text style={styles.submitText}>Send</Text>
      </TouchableOpacity>
    </View>
  );

  /* ---------------- MAIN UI ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title="Help & Support"
        onBackPress={() =>
          screen === "menu" ? router.back() : setScreen("menu")
        }
      />

      <ScrollView contentContainerStyle={styles.container}>
        {screen === "menu" && renderMenu()}
        {screen === "topics" && renderTopics()}
        {screen === "faq" && renderFAQ()}
        {screen === "gigs" && renderGigs()}
        {screen === "feedback" && renderFeedback()}
      </ScrollView>
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },

  card: {
    backgroundColor: "#F4F4F4",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },

  cardText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
  },

  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  quickBtn: {
    flex: 1,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    marginVertical: 10,
  },

  faqItem: {
    marginBottom: 14,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
    paddingBottom: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  question: {
    flex: 1,
    fontFamily: fontStyle.medium,
  },

  answer: {
    marginTop: 8,
    color: "#666",
  },

  feedbackCard: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
  },

  feedbackTitle: {
    fontFamily: fontStyle.semiBold,
    marginBottom: 15,
  },

  inputBox: {
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  inputLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 5,
  },

  input: {
    fontSize: 14,
  },

  rateTitle: {
    marginTop: 10,
    fontFamily: fontStyle.semiBold,
  },

  starRow: {
    flexDirection: "row",
    gap: 8,
    marginVertical: 15,
  },

  submitBtn: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  submitText: {
    color: "#fff",
    fontFamily: fontStyle.medium,
  },

  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 8,
  },
});
