import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Colors, Typography } from "../../theme";

const ToggleButton = ({ label, value, onChange }) => {
  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
    >
      {label && <Text style={{ fontSize: Typography.body }}>{label}</Text>}
      <View
        style={{
          width: 40,
          height: 22,
          borderRadius: 11,
          backgroundColor: value ? Colors.primary : Colors.gray300,
          padding: 2,
        }}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: Colors.textLight,
            alignSelf: value ? "flex-end" : "flex-start",
          }}
        />
      </View>
    </TouchableOpacity>
  );
};

export default ToggleButton;
