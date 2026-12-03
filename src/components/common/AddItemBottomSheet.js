import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { Colors } from "../../theme";
import { fs } from "../../utils/scale";

const AddItemModal = ({
  visible,
  title,
  label,
  placeholder,
  onClose,
  onSubmit,
}) => {
  const inputRef = useRef < TextInput > null;

  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  /* ---------- focus AFTER open (fix keyboard jump) ---------- */
  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    } else {
      setValue("");
      setError("");
    }
  }, [visible]);

  /* ---------- validation (TEXT ONLY) ---------- */

  const validate = (text) => {
    const trimmed = text.trim();

    if (!trimmed) return "Required field";
    if (!/^[A-Za-z\s]+$/.test(trimmed)) return "Only letters allowed";
    if (trimmed.length < 3) return "Minimum 3 characters";

    return "";
  };

  const handleChange = (t) => {
    // remove numbers instantly
    const cleaned = t.replace(/[^A-Za-z\s]/g, "");

    setValue(cleaned);
    setError(validate(cleaned));
  };

  const handleSubmit = () => {
    Keyboard.dismiss();

    const err = validate(value);
    if (err) return setError(err);

    onSubmit(value.trim());
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <View style={styles.container}>
            {label && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{label}</Text>
              </View>
            )}

            <Text style={styles.title}>{title}</Text>

            <TextInput
              ref={inputRef}
              value={value}
              onChangeText={handleChange}
              placeholder={placeholder}
              style={[styles.input, error && styles.inputError]}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              autoCapitalize="words"
            />

            {!!error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.actions}>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.cancel}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.addBtn,
                  (!value.trim() || !!error) && styles.disabled,
                ]}
                disabled={!value.trim() || !!error}
                onPress={handleSubmit}
              >
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default AddItemModal;

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  /* ⭐ dynamic height — no magic padding */
  container: {
    backgroundColor: "#F1F5F4",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  chip: {
    alignSelf: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },

  chipText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: fs(13),
  },

  title: {
    textAlign: "center",
    fontSize: fs(18),
    fontWeight: "600",
    marginBottom: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#fff",
    fontSize: fs(16),
  },

  inputError: {
    borderColor: "#ff4d4f",
  },

  error: {
    color: "#ff4d4f",
    marginTop: 6,
    fontSize: fs(12),
  },

  actions: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cancel: {
    color: Colors.primary,
    fontSize: fs(15),
    fontWeight: "500",
  },

  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },

  addText: {
    color: Colors.textLight,
    fontWeight: "600",
  },

  disabled: {
    opacity: 0.4,
  },
});
