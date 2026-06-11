import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import i18n from "../../src/i18n";

import { Colors, Spacing, Typography, fontStyle } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { router } from "expo-router";
const LANGUAGES = [
  { label: "English", native: "English", value: "en" },
  { label: "हिन्दी", native: "Hindi", value: "hi" },
  { label: "मराठी", native: "Marathi", value: "mr" },
  // { label: "தமிழ்", native: "Tamil", value: "ta" },
  // { label: "తెలుగు", native: "Telugu", value: "te" },
  // { label: "ಕನ್ನಡ", native: "Kannada", value: "kn" },
  // { label: "മലയാളം", native: "Malayalam", value: "ml" },
  // { label: "ગુજરાતી", native: "Gujarati", value: "gu" },
  // { label: "ਪੰਜਾਬੀ", native: "Punjabi", value: "pa" },
  // { label: "বাংলা", native: "Bengali", value: "bn" },
  { label: "ଓଡ଼ିଆ", native: "Odia", value: "or" },
];
const AppSetting = () => {
  const { t } = useTranslation();

  const [bankOpen, setBankOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const [mute, setMute] = useState(false);
  const [language, setLanguage] = useState("en");

  const [banks, setBanks] = useState([
    {
      id: 1,
      name: "John Doe",
      ifsc: "SBIN0001234",
      account: "1234567890",
    },
  ]);

  const [contacts, setContacts] = useState([
    { id: 1, phone: "+91 9876543210" },
  ]);

  useEffect(() => {
    const loadLanguage = async () => {
      const saved = await SecureStore.getItemAsync("LANGUAGE");
      if (saved) setLanguage(saved);
    };
    loadLanguage();
  }, []);

  const changeLanguage = async (lang) => {
    await SecureStore.setItemAsync("LANGUAGE", lang);
    await i18n.changeLanguage(lang);
    setLanguage(lang);

    Toast.show({
      type: "success",
      text1: "Updated",
      text2: "Language changed",
    });
  };

  const deleteBank = (id) => {
    setBanks(banks.filter((b) => b.id !== id));
  };

  const deleteContact = (id) => {
    setContacts(contacts.filter((c) => c.id !== id));
  };

  const maskAccount = (acc) => "•••• " + acc.slice(-4);

  return (
    <GradientScreen>
      <CommonHeader
        title={"Settings"}
        onBackPress={() => router.push("/(tabs)/profile")}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION CARD */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.header}
            onPress={() => setBankOpen(!bankOpen)}
          >
            <Text style={styles.title}>{t("bank_&_payment_details")}</Text>
            <Ionicons
              name={bankOpen ? "chevron-up" : "chevron-down"}
              size={20}
            />
          </TouchableOpacity>

          {bankOpen && (
            <View style={styles.content}>
              {banks.length > 0 ? (
                banks.map((item) => (
                  <View key={item.id} style={styles.bankCard}>
                    <View>
                      <Text style={styles.bankName}>{item.name}</Text>

                      <Text style={styles.bankMeta}>
                        {maskAccount(item.account)}
                      </Text>

                      <Text style={styles.bankMeta}>{item.ifsc}</Text>
                    </View>

                    <TouchableOpacity onPress={() => deleteBank(item.id)}>
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#ff4d4f"
                      />
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <TouchableOpacity style={styles.emptyAddButton}>
                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color={Colors.primary}
                  />

                  <Text style={styles.emptyAddText}>Add Bank Account</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* EMERGENCY */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.header}
            onPress={() => setEmergencyOpen(!emergencyOpen)}
          >
            <Text style={styles.title}>{t("emergency_contact")}</Text>
            <Ionicons
              name={emergencyOpen ? "chevron-up" : "chevron-down"}
              size={20}
            />
          </TouchableOpacity>

          {emergencyOpen && (
            <View style={styles.content}>
              {contacts.length > 0 ? (
                contacts.map((item) => (
                  <View key={item.id} style={styles.rowCard}>
                    <Text style={styles.phone}>{item.phone}</Text>

                    <TouchableOpacity onPress={() => deleteContact(item.id)}>
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#ff4d4f"
                      />
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <TouchableOpacity style={styles.emptyAddButton}>
                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color={Colors.primary}
                  />

                  <Text style={styles.emptyAddText}>Add Emergency Contact</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* LANGUAGE */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.header}
            onPress={() => setLanguageOpen(!languageOpen)}
          >
            <Text style={styles.title}>{t("select_language")}</Text>
            <Ionicons
              name={languageOpen ? "chevron-up" : "chevron-down"}
              size={20}
            />
          </TouchableOpacity>

          {languageOpen && (
            <View style={styles.content}>
              {LANGUAGES.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.languageRow,
                    language === item.value && styles.activeLang,
                  ]}
                  onPress={() => changeLanguage(item.value)}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text style={styles.langPrimary}>{item.label}</Text>
                    <Text style={styles.langSecondary}>{item.native}</Text>
                  </View>

                  {language === item.value && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={Colors.primary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* MUTE */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.title}>{t("mute_notifications")}</Text>
            <Switch value={mute} onValueChange={setMute} />
          </View>
        </View>
      </ScrollView>
    </GradientScreen>
  );
};

export default AppSetting;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  section: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 14,
    overflow: "hidden",
    elevation: 2,
  },

  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 15,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
  langPrimary: {
    fontSize: 15,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  langSecondary: {
    fontSize: 12,
    color: "#777",
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  bankCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  bankName: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
  },

  bankMeta: {
    fontSize: 12,
    color: "#777",
  },

  rowCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  phone: {
    fontSize: 14,
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 6,
  },

  addText: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
  },

  languageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },

  activeLang: {
    backgroundColor: "#f0f9f4",
  },

  langText: {
    fontSize: 14,
  },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },

  saveBtn: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
  emptyAddButton: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,

    borderRadius: 14,
    paddingVertical: 18,

    alignItems: "center",
    justifyContent: "center",

    flexDirection: "row",

    backgroundColor: "#F6FFF8",
  },

  emptyAddText: {
    marginLeft: 8,
    color: Colors.primary,
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
  },
});
