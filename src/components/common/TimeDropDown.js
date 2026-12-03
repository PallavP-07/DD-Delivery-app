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
import { Colors, fontStyle, Radius, Spacing, Typography } from "@/theme";
import { fs } from "../../utils/scale";



const { height: screenHeight, width: screenWidth } = Dimensions.get("window");

export default function CommonDropdown({
  label = "Select",
  value,
  options = [],
  onSelect,
  error,
}) {
  const buttonRef = useRef<View>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const shakeAnim = useRef(new Animated.Value(0)).current;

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
        top: y + height + 54,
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
    ({ item }: { item }) => {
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
    shakeTransform, // Apply shake only when error
  ];

  const chevronColor = error ? Colors.danger : Colors.darkGreen; // Red chevron on error

  return (
    <>
      {/* Dropdown Button */}
      <View ref={buttonRef}>
        <TouchableOpacity
          style={buttonStyle}
          onPress={openDropdown}
          activeOpacity={0.8}
          accessibilityRole="combobox"
          accessibilityState={{ invalid: !!error }}
          accessibilityLabel={
            error || `${label}: ${value?.label || "Select option"}`
          }
        >
          <Text
            style={[styles.buttonText, error && styles.buttonTextError]}
            numberOfLines={1}
          >
            {value?.label || label}
          </Text>
          <Ionicons
            name={visible ? "chevron-up" : "chevron-down"}
            size={24}
            color={chevronColor}
          />
        </TouchableOpacity>

        {/* ✅ ERROR MESSAGE (like FloatingInput) */}
        {error && <Text style={styles.errorText}>{error}</Text>}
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

const styles = StyleSheet.create({
  button: {
    height: 40,
    paddingHorizontal: Spacing.xxl,
    borderRadius: Radius.sm,
    backgroundColor: Colors.green100,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    justifyContent: "space-between",
  },
  buttonActive: {
    borderColor: Colors.darkGreen,
    backgroundColor: Colors.green300,
    elevation: 4,
    shadowColor: Colors.darkGreen,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  buttonError: {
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
    color: Colors.darkGreen,
    marginRight: Spacing.md,
  },
  buttonTextError: {
    color: Colors.danger || "#dc2626",
  },
  errorText: {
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
    backgroundColor: Colors.textLight,
    borderRadius: Radius.md,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    alignSelf: "flex-start",
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    textAlign: "center",
  },
  item: {
    maxHeight: 48,
    padding: Spacing.md,
    flexDirection: "row",
    textAlign: "center",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: Spacing.sm,
  },
  itemActive: {
    backgroundColor: Colors.green200 || "#f0f9ff",
  },
  itemText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
  },
});
