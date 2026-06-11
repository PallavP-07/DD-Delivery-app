import React, { useState } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Colors, fontStyle, Typography } from "@/theme";
import { Feather, Ionicons } from "@expo/vector-icons";

type TimeInputProps = {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
};

const TimeInput = ({ label, value, onChange }: TimeInputProps) => {
  const [showPicker, setShowPicker] = useState(false);

  const handleChange = (_: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      onChange(selectedDate);
    }
  };

  const formattedTime = value.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={{ flex: 1 }}>
      <Text
        style={{
          fontSize: Typography.body,
          fontFamily: fontStyle.regular,
          marginBottom: 2,
          color: Colors.gray600,
        }}
      >
        {label}
      </Text>

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={{
          borderWidth: 1,
          borderColor: Colors.gray300,
          borderRadius: 8,
          paddingVertical: 12,
          paddingHorizontal: 12,
          backgroundColor: Colors.gray100,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        }}
      >
        <Feather name="clock" size={20} color={Colors.primary} />
        <Text
          style={{ fontSize: Typography.h3, fontFamily: fontStyle.regular }}
        >
          {formattedTime}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={value}
          mode="time"
          display={Platform.OS === "android" ? "clock" : "spinner"}
          onChange={handleChange}
        />
      )}
    </View>
  );
};

export default TimeInput;
