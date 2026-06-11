import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Typography, fontStyle } from "../../theme";
import { router } from "expo-router";


/* ================= COMPONENT ================= */

const CommonHeader = ({
  title,
  showBack = true,
  onBackPress,
  menuItems = [],
}) => {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <>
      {/* HEADER */}
      <View style={styles.header}>
        {/* BACK BUTTON */}
        {showBack ? (
          <Pressable
            hitSlop={10}
            onPress={() => {
              if (onBackPress) {
                onBackPress();
                return;
              }

              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/home"); // ✅ fallback route
              }
            }}
            android_ripple={{
              color: "rgba(255,255,255,0.2)",
              borderless: true,
            }}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Ionicons name="chevron-back" size={28} color={Colors.textLight} />
          </Pressable>
        ) : (
          <View style={{ width: 28 }} />
        )}

        {/* TITLE */}
        <Text style={styles.title}>{title}</Text>

        {/* MENU */}
        {menuItems.length > 0 ? (
          <Pressable
            hitSlop={10}
            onPress={() => setMenuVisible(true)}
            android_ripple={{
              color: "rgba(255,255,255,0.2)",
              borderless: true,
            }}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Ionicons
              name="ellipsis-vertical"
              size={22}
              color={Colors.textLight}
            />
          </Pressable>
        ) : (
          <View style={{ width: 22 }} />
        )}
      </View>

      {/* MENU MODAL */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setMenuVisible(false)}>
          <View style={styles.menuPopover}>
            {menuItems.map((item, index) => (
              <MenuItem
                key={index}
                {...item}
                onPress={() => {
                  setMenuVisible(false);
                  item.onPress();
                }}
              />
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

export default CommonHeader;

/* ================= MENU ITEM ================= */

function MenuItem({ icon, label, onPress, destructive }: HeaderMenuItem) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: "rgba(0,0,0,0.08)" }}
      style={({ pressed }) => [styles.menuItem, pressed && styles.menuPressed]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={destructive ? "#E53935" : Colors.textDark}
      />
      <Text style={[styles.menuItemText, destructive && { color: "#E53935" }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    textAlign: "center",
    fontSize: Typography.h2,
    fontFamily: fontStyle.regular,
    color: Colors.textLight,
  },

  pressed: {
    opacity: 0.6,
    transform: [{ scale: 0.96 }],
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  menuPopover: {
    position: "absolute",
    top: Platform.OS === "ios" ? 80 : 100,
    right: 16,
    backgroundColor: Colors.textLight,
    borderRadius: 14,
    padding: 14,
    minWidth: 180,
    elevation: 10,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },

  menuPressed: {
    opacity: 0.6,
  },

  menuItemText: {
    marginLeft: 12,
    fontSize: Typography.body,
    lineHeight: Typography.h2,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },
});
