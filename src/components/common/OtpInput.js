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
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  const gap = 12;
  const MAX_BOX_SIZE = 48;
  const MIN_BOX_SIZE = 40;

  const boxSize =
    containerWidth > 0
      ? Math.max(
          MIN_BOX_SIZE,
          Math.min(
            MAX_BOX_SIZE,
            (containerWidth - gap * (length - 1)) / length,
          ),
        )
      : 48;
  /* -------- Autofocus -------- */
  useEffect(() => {
    if (autoFocus) {
      InteractionManager.runAfterInteractions(() => {
        inputs.current[0]?.focus();
      });
    }
  }, [autoFocus]);

  const triggerComplete = (otpArray) => {
    if (otpArray.every((v) => v !== "")) {
      onComplete?.(otpArray.join(""));
      Keyboard.dismiss();
    }
  };

  const handleChange = (text, index) => {
    const cleanText = text.replace(/[^0-9]/g, "");
    if (cleanText.length === 0) {
      const newValue = [...value];
      newValue[index] = "";
      onChange(newValue);
      return;
    }
    let newValue = [...value];

    // 🔥 Full paste (entire OTP)
    if (cleanText.length === length) {
      newValue = cleanText.slice(0, length).split("");
      onChange(newValue);

      setTimeout(() => {
        inputs.current[length - 1]?.focus();
      }, 50);

      triggerComplete(newValue);
      return;
    }

    // 🔥 Partial paste
    if (cleanText.length > 1) {
      cleanText.split("").forEach((char, i) => {
        if (index + i < length) {
          newValue[index + i] = char;
        }
      });

      onChange(newValue);

      const nextIndex = Math.min(index + cleanText.length, length - 1);

      setTimeout(() => {
        inputs.current[nextIndex]?.focus();
      }, 50);

      triggerComplete(newValue);
      return;
    }

    // 🔥 Single digit input
    newValue[index] = cleanText;
    onChange(newValue);

    if (index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    triggerComplete(newValue);
  };

  const handleBackspace = (index) => {
    const newValue = [...value];

    // If current box has value
    if (newValue[index]) {
      newValue[index] = "";
      onChange(newValue);

      if (index > 0) {
        requestAnimationFrame(() => {
          inputs.current[index - 1]?.focus();
        });
      }

      return;
    }
    // Move back + clear previous
    if (index > 0) {
      newValue[index - 1] = "";

      onChange(newValue);

      requestAnimationFrame(() => {
        inputs.current[index - 1]?.focus();
      });
    }
  };

  return (
    <View
      style={styles.containerWrapper}
      onLayout={(e) => {
        setContainerWidth(e.nativeEvent.layout.width);
      }}
    >
      {inputLabel ? <Text style={styles.otpLabel}>{inputLabel}</Text> : null}

      <View style={styles.container}>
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
                  height: boxSize + 1.5,
                },
                isFocused && styles.activeInput,
              ]}
              autoCapitalize="none"
              allowFontScaling={false}
              contextMenuHidden={false}
              selectTextOnFocus
              secureTextEntry={secure}
              returnKeyType="done"
              autoCorrect={false}
              /* 🔥 Better UX */
              caretHidden={false}
              selectionColor={Colors.primary}
              textAlign="center"
              maxLength={index === 0 ? length : 1}
              keyboardType="number-pad"
              textContentType={index === 0 ? "oneTimeCode" : "none"}
              autoComplete={
                index === 0
                  ? Platform.OS === "android"
                    ? "sms-otp"
                    : "one-time-code"
                  : "off"
              }
              importantForAutofill={index === 0 ? "yes" : "no"}
              onChangeText={(text) => handleChange(text, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(-1)}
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
    width: "100%",
    gap: 12,
    marginVertical: Spacing.md,
  },

  input: {
    borderRadius: Radius.md,
    backgroundColor: "#FAFAFA",
    borderColor: "#E5E7EB",
    fontSize: Typography.h1,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    borderWidth: 1.5,
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,

    textAlign: "center",
    textAlignVertical: "center",
  },
  activeInput: {
    borderColor: Colors.primary,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: Colors.primary,

    shadowColor: Colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 2,
  },
});
