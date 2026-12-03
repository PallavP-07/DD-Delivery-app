import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import i18n from "../../src/i18n";

import { Colors, fontStyle } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { router } from "expo-router";
import { useAgentStore } from "../../src/store/agentStore";
import {
  getNotificationStatus,
  updateNotificationStatus,
} from "../../src/api/agentApi";
import ConfirmModal from "../../src/components/ui/ConfirmModel";
import { fs } from "../../src/utils/scale";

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
  const [showMuteModal, setShowMuteModal] = useState(false);
  const [updatingMute, setUpdatingMute] = useState(false);
  const [language, setLanguage] = useState("en");
  const { getProfile, profile } = useAgentStore();

  useEffect(() => {
    getProfile();
  }, []);

  useEffect(() => {
    loadNotificationStatus();
  }, []);

  const loadNotificationStatus = async () => {
    try {
      const response = await getNotificationStatus();
      console.log("Notification status response:", response);

      const result = response?.data?.data ?? response?.data;

      setMute(Number(result?.is_notification_mute) === 1);
    } catch (error) {
      console.error(
        "Failed to fetch notification status:",
        error?.response?.data || error?.message,
      );

      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Unable to load notification settings.",
      });
    }
  };
  useEffect(() => {
    const loadLanguage = async () => {
      const saved = await SecureStore.getItemAsync("LANGUAGE");
      if (saved) setLanguage(saved);
    };
    loadLanguage();
  }, []);

  if (!profile) {
    return (
      <GradientScreen>
        <CommonHeader title="Settings" />

        <View style={styles.loader}>
          <ActivityIndicator size="large" color={Colors.primary} />

          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </GradientScreen>
    );
  }

  const payment = profile?.payment || {};
  const emergencyContacts = profile?.emergency_contacts || [];
  const hasBank = !!payment?.account_number && !!payment?.account_holder_name;
  const hasEmergency = emergencyContacts.length > 0;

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

  const maskAccount = (acc = "") => {
    if (!acc) return "Not Available";
    if (acc.length <= 4) return acc;
    return `•••• ${acc.slice(-4)}`;
  };

  const handleMuteToggle = (value) => {
    if (updatingMute) return;

    if (value) {
      // Ask for confirmation only when enabling mute.
      setShowMuteModal(true);
    } else {
      // Unmuting does not need confirmation.
      handleUpdateMute(false);
    }
  };

  const handleConfirmMute = async () => {
    setShowMuteModal(false);
    await handleUpdateMute(true);
  };

  const handleUpdateMute = async (shouldMute) => {
    if (updatingMute) return;

    const previousMute = mute;

    try {
      setUpdatingMute(true);

      const response = await updateNotificationStatus({
        is_notification_mute: shouldMute ? 1 : 0,
      });

      // Update the UI after the API succeeds.
      setMute(shouldMute);

      Toast.show({
        type: "success",
        text1: "Success",
        text2: shouldMute
          ? "Notifications muted successfully."
          : "Notifications enabled successfully.",
      });
    } catch (error) {
      setMute(previousMute);

      console.error(
        "Failed to update notification status:",
        error?.response?.data || error?.message,
      );

      Toast.show({
        type: "error",
        text1: "Update Failed",
        text2: "Unable to update notification settings. Please try again.",
      });
    } finally {
      setUpdatingMute(false);
    }
  };
  return (
    <GradientScreen>
      <CommonHeader title={"Settings"} onBackPress={() => router.back()} />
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
              {hasBank ? (
                <View style={styles.bankCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bankName}>
                      {payment.account_holder_name || "Not Available"}
                    </Text>

                    <Text style={styles.bankMeta}>
                      {maskAccount(payment.account_number || "")}
                    </Text>

                    <Text style={styles.bankMeta}>
                      IFSC : {payment.ifsc_code || "-"}
                    </Text>

                    <Text style={styles.bankMeta}>
                      Payout : {payment.payout_period || "-"}
                    </Text>
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.emptyAddButton}>
                  <Text style={styles.emptyAddText}>No Bank Account Added</Text>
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
              {hasEmergency ? (
                emergencyContacts.map((item) => (
                  <View key={item.id} style={styles.rowCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bankName}>{item.name}</Text>

                      <Text style={styles.bankMeta}>{item.relation}</Text>

                      <Text style={styles.phone}>{item.contact_number}</Text>
                    </View>
                  </View>
                ))
              ) : (
                <TouchableOpacity style={styles.emptyAddButton}>
                  <Text style={styles.emptyAddText}>No Emergency Contact</Text>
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

        {/* MUTE NOTIFICATIONS */}
        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={styles.title}>{t("mute_notifications")}</Text>

            {updatingMute ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Switch
                value={mute}
                onValueChange={handleMuteToggle}
                disabled={updatingMute}
                trackColor={{
                  false: "#D1D5DB",
                  true: Colors.primary,
                }}
              />
            )}
          </View>
        </View>

        <ConfirmModal
          visible={showMuteModal}
          image={require("../../assets/png/mute-notification.png")}
          title="Mute Notifications?"
          description="Are you sure you want to mute notifications? You may stop receiving important updates."
          confirmText="Yes, Mute"
          cancelText="Cancel"
          onConfirm={handleConfirmMute}
          onCancel={() => setShowMuteModal(false)}
        />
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
    borderRadius: 18,
    marginBottom: 16,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },
  langPrimary: {
    fontSize: fs(15),
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  langSecondary: {
    fontSize: fs(12),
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
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },

  bankMeta: {
    fontSize: fs(12),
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
    fontSize: fs(14),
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
    fontSize: fs(14),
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
    fontSize: fs(16),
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
    fontSize: fs(14),
    fontFamily: fontStyle.semiBold,
  },
});
