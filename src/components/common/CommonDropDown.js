import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  Animated, // Added for error shake animation
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "../../theme";
import { fs } from "../../utils/scale";

const { height: screenHeight, width: screenWidth } = Dimensions.get("window");

export default function CommonDropdown({
  label = "Select",
  value,
  options = [],
  onSelect,
  error, // ✅ NEW
  disabled = false,
}) {
  const buttonRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const shakeAnim = useRef(new Animated.Value(0)).current; // ✅ Shake for error UX

  // ✅ ERROR SHAKE ANIMATION (subtle feedback)
  useEffect(() => {
    if (error) {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [error]);

  const shakeTransform = {
    transform: [
      {
        translateX: shakeAnim.interpolate({
          inputRange: [-10, 0, 10],
          outputRange: [-8, 0, 8],
        }),
      },
    ],
  };

  // -------------------------------
  // Open dropdown (measure button)
  // -------------------------------
  const openDropdown = () => {
    buttonRef.current?.measureInWindow((x, y, width, height) => {
      setPosition({
        top: y + height + 40,
        left: Math.max(16, Math.min(x, screenWidth - width - 16)),
        width,
      });
      setVisible(true);
    });
  };

  const closeDropdown = () => setVisible(false);

  // -------------------------------
  // Select option (clears error)
  // -------------------------------
  const handleSelect = useCallback(
    (item) => {
      onSelect(item);
      closeDropdown();
    },
    [onSelect],
  );

  // -------------------------------
  // Render item
  // -------------------------------
  const renderItem = useCallback(
    ({ item }) => {
      const isSelected = value?.value === item.value;

      return (
        <TouchableOpacity
          style={[styles.item, isSelected && styles.itemActive]}
          onPress={() => handleSelect(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.itemText}>{item.label}</Text>
          {isSelected && (
            <Ionicons name="checkmark" size={20} color={Colors.darkGreen} />
          )}
        </TouchableOpacity>
      );
    },
    [value?.value, handleSelect],
  );

  // -------------------------------
  // Dropdown height (UX safe)
  // -------------------------------
  const dropdownMaxHeight = Math.min(340, screenHeight - position.top - 16);

  // ✅ BUTTON STATE (error, active, normal)
  const buttonStyle = [
    styles.button,
    visible && styles.buttonActive,
    error && styles.buttonError,
    disabled && styles.buttonDisabled,
    shakeTransform,
  ];

  const chevronColor = disabled ? "#9CA3AF" : error ? Colors.danger : "#606060";
  return (
    <>
      {/* Dropdown Button */}
      <View ref={buttonRef}>
        <TouchableOpacity
          style={buttonStyle}
          onPress={!disabled ? openDropdown : undefined}
          disabled={disabled}
          activeOpacity={0.8}
          accessibilityRole="combobox"
          accessibilityState={{ invalid: !!error }}
          accessibilityLabel={
            error || `${label}: ${value?.label || "Select option"}`
          }
        >
          <Text
            style={[
              styles.buttonText,
              error && styles.buttonTextError,
              disabled && styles.buttonTextDisabled,
            ]}
            numberOfLines={1}
          >
            {value?.label || label}
          </Text>
          <Ionicons
            name={visible ? "chevron-up" : "chevron-forward"}
            size={24}
            color={chevronColor}
          />
        </TouchableOpacity>

        {/* ✅ ERROR MESSAGE (like FloatingInput) */}
        {/* <Text style={[styles.errorText, { opacity: error ? 1 : 0 }]}>
          {error || "placeholder"}
        </Text> */}
      </View>

      {/* Dropdown Modal */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeDropdown}
      >
        <Pressable style={styles.overlay} onPress={closeDropdown}>
          <View
            style={[
              styles.dropdown,
              {
                top: position.top,
                left: position.left,
                width: position.width,
                maxHeight: dropdownMaxHeight,
              },
            ]}
          >
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

// ===============================
// Styles (Enhanced for Error States)
// ===============================
const styles = StyleSheet.create({
  button: {
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1.5, // Slightly thicker for visibility
    borderColor: Colors.gray300,
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    justifyContent: "space-between",
  },
  buttonActive: {
    borderColor: Colors.darkGreen,
    backgroundColor: "#eff6ff",
    elevation: 4,
    shadowColor: Colors.darkGreen,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  buttonError: {
    // ✅ NEW: Error state
    borderColor: Colors.danger || "#ef4444",
    backgroundColor: "#fef2f2",
    elevation: 4,
    shadowColor: Colors.danger || "#ef4444",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  buttonText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
    flex: 1,
    marginRight: 8,
  },
  buttonTextError: {
    // ✅ NEW: Red text on error
    color: Colors.danger || "#dc2626",
  },
  errorText: {
    // ✅ NEW: Error message style (matches FloatingInput)
    fontSize: fs(12),
    color: Colors.danger || "#dc2626",
    marginTop: 4,
    fontFamily: fontStyle.regular,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  dropdown: {
    position: "absolute",
    backgroundColor: Colors.textLight || "#fff",
    borderRadius: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  item: {
    height: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 8,
    marginHorizontal: 6,
    marginVertical: 2,
  },
  itemActive: {
    backgroundColor: Colors.lightBackground || "#f0f9ff",
  },
  itemText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
  },

  buttonDisabled: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    opacity: 0.7,
  },

  buttonTextDisabled: {
    color: "#9CA3AF",
  },
});
