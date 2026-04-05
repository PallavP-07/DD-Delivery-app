import React, { useMemo, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import { Calendar } from "react-native-calendars";
import dayjs from "dayjs";
import { Colors } from "../../theme";

const CustomCalendar = ({
  mode = "future",
  minDate,
  maxDate,
  selectedDate,
  onSelect,
}) => {
  const today = dayjs().format("YYYY-MM-DD");

  const [currentMonth, setCurrentMonth] = useState(today);

  /* ---------------- LIMITS ---------------- */
  const computedMinDate = useMemo(() => {
    if (mode === "future") return today;
    return minDate;
  }, [mode, minDate]);

  const computedMaxDate = useMemo(() => {
    if (mode === "past") return today;
    return maxDate;
  }, [mode, maxDate]);

  /* ---------------- DISABLE ---------------- */
  const isDisabled = (date) => {
    const d = dayjs(date);
    const t = dayjs(today);

    if (mode === "future") return d.isBefore(t, "day");
    if (mode === "past") return d.isAfter(t, "day");

    if (mode === "custom") {
      if (minDate && d.isBefore(dayjs(minDate))) return true;
      if (maxDate && d.isAfter(dayjs(maxDate))) return true;
    }

    return false;
  };

  /* ---------------- MARK ---------------- */
  const markedDates = selectedDate
    ? {
        [selectedDate]: {
          selected: true,
          selectedColor: Colors.primary,
        },
      }
    : {};

  return (
    <View style={styles.container}>
      <Calendar
        current={currentMonth}
        minDate={computedMinDate}
        maxDate={computedMaxDate}
        markedDates={markedDates}
        hideExtraDays
        onMonthChange={(m) => setCurrentMonth(m.dateString)}
        onDayPress={(day) => {
          if (isDisabled(day.dateString)) return;
          onSelect?.(day.dateString);
        }}
        renderHeader={(date) => (
          <View style={styles.header}>
            <Text style={styles.headerText}>
              {dayjs(date).format("MMMM YYYY")}
            </Text>
          </View>
        )}
        theme={{
          calendarBackground: "#fff",
          textSectionTitleColor: "#999",
          todayTextColor: Colors.primary,
          arrowColor: Colors.primary,
        }}
        dayComponent={({ date }) => {
          if (!date) return null;

          const disabled = isDisabled(date.dateString);
          const isSelected = selectedDate === date.dateString;

          return (
            <TouchableOpacity
              disabled={disabled}
              onPress={() => onSelect(date.dateString)}
              style={[styles.day, isSelected && styles.selected]}
            >
              <Text
                style={[
                  styles.dayText,
                  isSelected && styles.selectedText,
                  disabled && styles.disabledText,
                ]}
              >
                {date.day}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default CustomCalendar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 10,
  },

  header: {
    alignItems: "center",
    marginBottom: 10,
  },

  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },

  day: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  selected: {
    backgroundColor: Colors.primary,
  },

  dayText: {
    fontSize: 14,
    color: "#000",
  },

  selectedText: {
    color: "#fff",
    fontWeight: "600",
  },

  disabledText: {
    color: "#ccc",
  },
});
