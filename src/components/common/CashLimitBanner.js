import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const CashLimitBanner = ({ current = 0, max = 2000, onPress }) => {
  const percent = max > 0 ? current / max : 0;

  let bg = "#ECFDF5";
  let text = "#065F46";
  let message = "You're within your cash limit";
  let cta = "View";
  let icon = "wallet-outline";

  if (percent > 0.6 && percent <= 0.8) {
    bg = "#FFFBEB";
    text = "#92400E";
    message = "Keep an eye on your cash limit";
    icon = "alert-circle-outline";
  }

  if (percent > 0.8 && percent < 1) {
    bg = "#FEF3C7";
    text = "#92400E";
    message = "Almost full — consider depositing soon";
    icon = "warning-outline";
  }

  if (percent >= 1) {
    bg = "#FEF2F2";
    text = "#991B1B";
    message = "Limit reached — cash orders paused";
    cta = "Deposit";
    icon = "close-circle-outline";
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: bg,
          borderColor: percent >= 1 ? "#DC2626" : "transparent",
          borderWidth: percent >= 1 ? 1.2 : 0,
        },
      ]}
    >
      {/* ICON */}
      <View style={[styles.iconBox, { backgroundColor: text + "20" }]}>
        <Ionicons name={icon} size={18} color={text} />
      </View>

      {/* CONTENT */}
      <View style={{ flex: 1 }}>
        <Text style={[styles.amount, { color: text }]}>
          ₹{formatAmount(current)}
          <Text style={styles.max}> / ₹{formatAmount(max)}</Text>
        </Text>

        <Text style={[styles.message, { color: text }]}>
          {message}
        </Text>

        {/* PROGRESS */}
        <View style={styles.progressBg}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(6, Math.min(percent * 100, 100))}%`,
                backgroundColor: text,
              },
            ]}
          />
        </View>
      </View>

      {/* CTA */}
      <View style={styles.cta}>
        <Text style={[styles.ctaText, { color: text }]}>{cta}</Text>
        <Ionicons name="chevron-forward" size={16} color={text} />
      </View>
    </TouchableOpacity>
  );
};

export default CashLimitBanner;

/* ---------- HELPERS ---------- */

const formatAmount = (value) => {
  if (value === null || value === undefined) return "0";
  return Number(value).toLocaleString("en-IN");
};

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
  },

  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  amount: {
    fontSize: 14,
    fontWeight: "700",
  },

  max: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6B7280",
  },

  message: {
    fontSize: 12,
    marginTop: 2,
    opacity: 0.9,
  },

  progressBg: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    marginTop: 6,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  cta: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },

  ctaText: {
    fontSize: 12,
    fontWeight: "600",
    marginRight: 2,
  },
});