import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";

import { router } from "expo-router";
import { Colors, fontStyle } from "../../src/theme";

import { FloatingInput } from "../../src/components/common/FloatingInput";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import { Ionicons } from "@expo/vector-icons";

import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";

const MAX_CONTACTS = 5;

const ContactForm = () => {
  const [contacts, setContacts] = useState([
    { name: "", phone: "", relation: "" },
  ]);

  const { submitEmergencyContacts, loading } = useOnboardingStore();

  /* ---------------- UPDATE FIELD ---------------- */
  const updateContact = (index, key, value) => {
    const updated = [...contacts];
    updated[index][key] = value;
    setContacts(updated);
  };

  /* ---------------- ADD CONTACT ---------------- */
  const addContact = () => {
    if (contacts.length >= MAX_CONTACTS) return;

    setContacts([...contacts, { name: "", phone: "", relation: "" }]);
  };

  /* ---------------- REMOVE CONTACT ---------------- */
  const removeContact = (index) => {
    const updated = contacts.filter((_, i) => i !== index);
    setContacts(updated);
  };

  /* ---------------- VALIDATION ---------------- */
  const validateContacts = () => {
    const numbersSet = new Set();

    for (let i = 0; i < contacts.length; i++) {
      const c = contacts[i];

      if (!c.name || c.name.trim().length < 2) {
        return `Contact ${i + 1}: Name must be at least 2 characters`;
      }

      if (!/^\d{10}$/.test(c.phone)) {
        return `Contact ${i + 1}: Enter valid 10-digit phone number`;
      }

      if (numbersSet.has(c.phone)) {
        return `Contact ${i + 1}: Duplicate phone number`;
      }

      numbersSet.add(c.phone);

      if (!c.relation || c.relation.trim().length < 2) {
        return `Contact ${i + 1}: Relation is required`;
      }
    }

    return null;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    const error = validateContacts();

    if (error) {
      Toast.show({
        type: "error",
        text1: error,
      });
      return;
    }

    try {
      const payload = {
        contacts: contacts.map((c) => ({
          name: c.name.trim(),
          contact_number: c.phone,
          relation: c.relation.trim(),
        })),
      };

      await submitEmergencyContacts(payload);

      Toast.show({
        type: "success",
        text1: "Contacts saved successfully",
      });

      router.back();
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Failed to save contacts",
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle="Emergency Details">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>

          {/* -------- CONTACT LIST -------- */}
          {contacts.map((item, index) => (
            <View key={index} style={styles.card}>
              {contacts.length > 1 && (
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeContact(index)}
                >
                  <Ionicons name="close" size={18} color="#fff" />
                </TouchableOpacity>
              )}

              <FloatingInput
                label="Name"
                required
                value={item.name}
                onChange={(v) => updateContact(index, "name", v)}
              />

              <FloatingInput
                label="Contact Number"
                required
                type="number"
                value={item.phone}
                onChange={(v) =>
                  updateContact(
                    index,
                    "phone",
                    v.replace(/[^0-9]/g, "").slice(0, 10),
                  )
                }
              />

              <FloatingInput
                label="Relation"
                required
                value={item.relation}
                onChange={(v) => updateContact(index, "relation", v)}
              />
            </View>
          ))}

          {/* -------- ADD MORE -------- */}
          {contacts.length < MAX_CONTACTS && (
            <TouchableOpacity style={styles.addMore} onPress={addContact}>
              <Text style={styles.addMoreText}>+ Add More</Text>
            </TouchableOpacity>
          )}

          {/* -------- INFO -------- */}
          <Text style={styles.infoText}>
            You can add maximum 5 emergency contacts
          </Text>

          {/* -------- BUTTON -------- */}
          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]}
            disabled={loading}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>
              {loading ? "Saving..." : "Save & Proceed"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default ContactForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
    marginBottom: 10,
  },

  card: {
    backgroundColor: Colors.gray100,
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
    position: "relative",
  },

  removeBtn: {
    position: "absolute",
    right: 8,
    top: 8,
    backgroundColor: "red",
    borderRadius: 20,
    padding: 4,
    zIndex: 10,
  },

  addMore: {
    alignSelf: "flex-end",
    marginTop: 6,
  },

  addMoreText: {
    color: Colors.primary,
    fontSize: 14,
    fontFamily: fontStyle.medium,
  },

  infoText: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: 13,
    marginTop: 20,
  },

  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
});
