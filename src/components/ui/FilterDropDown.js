import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fs } from "../../utils/scale";

export const FilterDropdown = ({
  options = [],
  onSelect,
  placeholder = "All",
}) => {
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState(null);

  const handleSelect = (item) => {
    setSelected(item);
    setVisible(false);
    onSelect?.(item); // send value to parent
  };

  return (
    <View>
      {/* Filter Icon */}
      <TouchableOpacity style={styles.iconBtn} onPress={() => setVisible(true)}>
        <Ionicons name="filter" size={20} color="#333" />
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        {/* Overlay */}
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={styles.dropdown}>
            {/* Default (All) */}
            <TouchableOpacity
              onPress={() => handleSelect(null)}
              style={styles.item}
            >
              <Text
                style={[styles.text, selected === null && styles.selectedText]}
              >
                {placeholder}
              </Text>
            </TouchableOpacity>

            {/* Options */}
            {options.map((item) => (
              <TouchableOpacity
                key={item.value}
                onPress={() => handleSelect(item)}
                style={styles.item}
              >
                <Text
                  style={[
                    styles.text,
                    selected?.value === item.value && styles.selectedText,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  iconBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#e3ffdc",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  dropdown: {
    width: 200,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 8,
    elevation: 5,
  },

  item: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  text: {
    fontSize: fs(16),
    color: "#333",
  },

  selectedText: {
    color: "green",
    fontWeight: "600",
  },
});
