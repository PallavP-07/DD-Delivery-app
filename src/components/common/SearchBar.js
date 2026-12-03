import React from "react";
import { View, TextInput, StyleSheet, TouchableOpacity } from "react-native";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle } from "../../theme";
import { fs } from "../../utils/scale";

const SearchBar = ({
  value,
  onChangeText,
  placeholder = "Search",
  onSearchPress,
  onMicPress,
  onClearPress,
  showSearchIcon = true,
  showMicIcon = true,
}) => {
  return (
    <View style={styles.container}>
      {showSearchIcon && (
        <Ionicons name="search" size={24} color={Colors.gray300} />
      )}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.gray500}
        style={styles.input}
        returnKeyType="search"
        onSubmitEditing={onSearchPress}
      />

      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            onChangeText("");
            onClearPress?.();
          }}
        >
          <Ionicons name="close-circle" size={24} color={Colors.gray400} />
        </TouchableOpacity>
      )}

      {showMicIcon && (
        <TouchableOpacity onPress={onMicPress}>
          <FontAwesome5
            name="microphone-alt"
            size={20}
            color={Colors.primary}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default SearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginVertical: 4,
    height: 52,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: fs(16),
    color: Colors.textDark,
    fontFamily: fontStyle.regular,
  },
});
