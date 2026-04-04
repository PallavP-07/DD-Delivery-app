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

const MAX_CONTACTS = 5;

const ContactForm = () => {
  const [contacts, setContacts] = useState([
    { name: "", phone: "", relation: "" },
  ]);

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

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = () => {
    console.log("CONTACTS:", contacts);
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.9} headerTitle="Emergency Details">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Emergency Number</Text>

          {/* -------- CONTACT LIST -------- */}
          {contacts.map((item, index) => (
            <View key={index} style={styles.card}>
              {/* Remove button (except first) */}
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
                onChange={(v) => updateContact(index, "phone", v)}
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
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Save & Proceed</Text>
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
