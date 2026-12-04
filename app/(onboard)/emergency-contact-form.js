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
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import CommonDropdown from "../../src/components/common/CommonDropDown";
import { fs } from "../../src/utils/scale";

const MAX_CONTACTS = 5;
const RELATIONS = [
  { label: "Father", value: "Father" },
  { label: "Mother", value: "Mother" },
  { label: "Brother", value: "Brother" },
  { label: "Sister", value: "Sister" },
  { label: "Spouse", value: "Spouse" },
  { label: "Guardian", value: "Guardian" },
  { label: "Friend", value: "Friend" },
  { label: "Relative", value: "Relative" },
  { label: "Other", value: "Other" },
];

const ContactForm = () => {
  const [contacts, setContacts] = useState([
    { name: "", phone: "", relation: "" },
  ]);

  const { submitEmergencyContacts, loading } = useOnboardingStore();

  /* ---------------- UPDATE FIELD ---------------- */
  const updateContact = (index, key, value) => {
    setContacts((prev) =>
      prev.map((contact, i) =>
        i === index ? { ...contact, [key]: value } : contact,
      ),
    );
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

  const validateContacts = () => {
    const phoneNumbers = new Set();

    for (let i = 0; i < contacts.length; i++) {
      const name = contacts[i].name.trim();
      const phone = contacts[i].phone.trim();
      const relation = contacts[i].relation.trim();

      if (!name) return `Contact ${i + 1}: Name is required`;

      if (name.length < 2)
        return `Contact ${i + 1}: Name must contain at least 2 characters`;

      if (!/^[A-Za-z ]+$/.test(name))
        return `Contact ${i + 1}: Name should contain only letters`;

      if (!phone) return `Contact ${i + 1}: Phone number is required`;

      if (!/^[6-9]\d{9}$/.test(phone))
        return `Contact ${i + 1}: Enter a valid mobile number`;

      if (/^(\d)\1+$/.test(phone))
        return `Contact ${i + 1}: Invalid phone number`;

      if (phoneNumbers.has(phone)) return `Duplicate phone number found`;

      phoneNumbers.add(phone);

      if (!relation) return `Contact ${i + 1}: Please select relation`;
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

      router.replace("/");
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
                maxLength={60}
                hint="Enter the contact's full name."
                value={item.name}
                onChange={(v) => updateContact(index, "name", v)}
              />

              <FloatingInput
                label="Contact Number"
                required
                type="number"
                maxLength={10}
                hint="Enter a 10-digit Indian mobile number."
                value={item.phone}
                onChange={(v) =>
                  updateContact(
                    index,
                    "phone",
                    v.replace(/[^0-9]/g, "").slice(0, 10),
                  )
                }
              />

              <CommonDropdown
                label="Relation"
                value={RELATIONS.find((x) => x.value === item.relation)}
                options={RELATIONS}
                onSelect={(option) =>
                  updateContact(index, "relation", option.value)
                }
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
    fontSize: fs(16),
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
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },

  infoText: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: fs(13),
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
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
  },
});
