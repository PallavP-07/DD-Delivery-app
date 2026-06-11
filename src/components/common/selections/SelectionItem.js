import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Colors, Typography, fontStyle } from "../../../theme";
import { MaterialIcons } from "@expo/vector-icons";

const SelectionItem = ({ label, selected, onPress, type = "checkbox" }) => {
  const size = 20;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
      }}
    >
      {/* Selection Box */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: type === "radio" ? size / 2 : 4,
          borderWidth: 1.5,
          borderColor: selected ? Colors.primary : Colors.primary,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 14,
          backgroundColor:
            selected && type === "checkbox" ? Colors.primary : "transparent",
        }}
      >
        {/* Checkbox Icon */}
        {selected && type === "checkbox" && (
          <MaterialIcons name="check" size={14} color="#fff" />
        )}

        {/* Radio Dot */}
        {selected && type === "radio" && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: Colors.primary,
            }}
          />
        )}
      </View>

      {/* Label */}
      <Text
        style={{
          fontSize: Typography.body,
          fontFamily: fontStyle.regular,
          color: Colors.textDark,
          lineHeight: Typography.body * 1.3, // ✅ helps vertical balance
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default SelectionItem;
