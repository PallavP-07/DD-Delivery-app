import { Colors, Radius, Spacing, Typography, fontStyle } from "../../theme";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  InteractionManager,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export const OtpInput = ({
  length = 6,
  value,
  onChange,
  onComplete,
  inputLabel,
  secure,
  autoFocus = false,
}) => {
  const inputs = useRef([]);
  const [focusedIndex, setFocusedIndex] = useState(null);

  /* -------- Autofocus -------- */
  useEffect(() => {
    if (autoFocus) {
      InteractionManager.runAfterInteractions(() => {
        if (inputs.current[0]) inputs.current[0].focus();
      });
    }
  }, [autoFocus]);

  const HORIZONTAL_PADDING = 34;
  const GAP = 8;
  const availableWidth = width - HORIZONTAL_PADDING - GAP * (length - 1);
  const boxSize = Math.min(54, availableWidth / length);

  const triggerComplete = (otpArray) => {
    if (otpArray.every((v) => v !== "")) {
      if (onComplete) onComplete(otpArray.join(""));
      Keyboard.dismiss();
    }
  };

  const handleChange = (text, index) => {
    const cleanText = text.replace(/[^0-9]/g, "");
    if (!cleanText) return;

    let newValue = [...value];

    // Full paste
    if (cleanText.length === length) {
      newValue = cleanText.split("").slice(0, length);
      onChange(newValue);
      inputs.current[length - 1]?.focus();
      triggerComplete(newValue);
      return;
    }

    // Partial paste
    if (cleanText.length > 1) {
      cleanText.split("").forEach((char, i) => {
        if (index + i < length) {
          newValue[index + i] = char;
        }
      });

      onChange(newValue);

      const nextIndex = Math.min(index + cleanText.length, length - 1);
      inputs.current[nextIndex]?.focus();

      triggerComplete(newValue);
      return;
    }

    // Single input
    newValue[index] = cleanText;
    onChange(newValue);

    if (index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    triggerComplete(newValue);
  };

  const handleBackspace = (index) => {
    const newValue = [...value];

    if (value[index]) {
      newValue[index] = "";
      onChange(newValue);

      if (index > 0) {
        inputs.current[index - 1]?.focus();
      }
      return;
    }

    if (index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.containerWrapper}>
      {inputLabel ? <Text style={styles.otpLabel}>{inputLabel}</Text> : null}

      <View style={[styles.container, { gap: GAP }]}>
        {Array.from({ length }).map((_, index) => {
          const isFocused = focusedIndex === index;

          return (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref)}
              value={value[index] || ""}
              style={[
                styles.input,
                {
                  width: boxSize,
                  height: boxSize,
                },
                isFocused && styles.activeInput,
              ]}
              keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              importantForAutofill="yes"
              secureTextEntry={secure}
              returnKeyType="done"
              autoCorrect={false}
              caretHidden={false}
              selectionColor={Colors.primary}
              textAlign="center"
              textAlignVertical="center"
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  handleBackspace(index);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  containerWrapper: {
    alignItems: "center",
    width: "100%",
  },

  otpLabel: {
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
    marginBottom: Spacing.sm,
  },

  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: Spacing.md,
  },

  input: {
    borderRadius: Radius.md,
    backgroundColor: Colors.gray100,
    fontSize: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    borderWidth: 1.5,
    borderColor: Colors.gray300,
    padding: 0,
  },

  activeInput: {
    borderColor: Colors.primary,
    color: Colors.primary,
  },
});
