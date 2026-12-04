import React, { useMemo, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import { Calendar } from "react-native-calendars";
import dayjs from "dayjs";
import { Modal, FlatList } from "react-native";
import { Colors } from "../../theme";
import { fs } from "../../utils/scale";

const CustomCalendar = ({
  mode = "future",
  minDate,
  maxDate,
  maxAge,
  selectedDate,
  onSelect,
}) => {
  const today = dayjs().format("YYYY-MM-DD");

  const [currentMonth, setCurrentMonth] = useState(
    dayjs(today).startOf("month").format("YYYY-MM-DD"),
  );
  const [showPicker, setShowPicker] = useState(false);
  /* ---------------- LIMITS ---------------- */
  const computedMinDate = useMemo(() => {
    if (mode === "future") return today;

    if (mode === "past" && Number.isFinite(maxAge) && maxAge >= 0) {
      const ageLimitDate = dayjs()
        .subtract(maxAge, "year")
        .format("YYYY-MM-DD");

      if (minDate && dayjs(minDate).isAfter(ageLimitDate, "day")) {
        return minDate;
      }

      return ageLimitDate;
    }

    return minDate;
  }, [mode, minDate, maxAge, today]);

  const computedMaxDate = useMemo(() => {
    if (mode === "future") {
      return dayjs().add(5, "year").endOf("year").format("YYYY-MM-DD");
    }

    if (mode === "past") return today;

    if (mode === "custom") return maxDate;

    return undefined;
  }, [mode, maxDate]);
  /* ---------------- DISABLE ---------------- */
  const isDisabled = (date) => {
    const d = dayjs(date);
    const t = dayjs(today);

    if (mode === "future") {
      const maxFuture = dayjs().add(5, "year").endOf("year");

      return d.isBefore(t, "day") || d.isAfter(maxFuture, "day");
    }

    if (mode === "past") {
      return (
        d.isAfter(t, "day") ||
        (computedMinDate && d.isBefore(dayjs(computedMinDate), "day"))
      );
    }

    if (mode === "custom") {
      if (minDate && d.isBefore(dayjs(minDate), "day")) return true;
      if (maxDate && d.isAfter(dayjs(maxDate), "day")) return true;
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
  const years = useMemo(() => {
    const current = dayjs().year();

    if (mode === "future") {
      return Array.from({ length: 6 }, (_, i) => current + i);
    }

    if (mode === "past") {
      if (Number.isFinite(maxAge) && maxAge >= 0) {
        const firstYear = dayjs(computedMinDate).year();
        return Array.from(
          { length: current - firstYear + 1 },
          (_, i) => current - i,
        );
      }

      return Array.from({ length: 60 }, (_, i) => current - i);
    }

    return Array.from({ length: 100 }, (_, i) => current - i);
  }, [mode, maxAge, computedMinDate]);
  return (
    <View style={styles.container}>
      <Calendar
        key={currentMonth}
        current={currentMonth}
        minDate={computedMinDate}
        maxDate={computedMaxDate}
        markedDates={markedDates}
        hideExtraDays
        onMonthChange={(m) => {
          setCurrentMonth(
            dayjs(m.dateString).startOf("month").format("YYYY-MM-DD"),
          );
        }}
        onDayPress={(day) => {
          if (isDisabled(day.dateString)) return;
          onSelect?.(day.dateString);
        }}
        renderHeader={(date) => (
          <TouchableOpacity
            onPress={() => setShowPicker(true)}
            style={styles.header}
          >
            <Text style={styles.headerText}>
              {dayjs(date).format("MMMM YYYY")}
            </Text>
          </TouchableOpacity>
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
              onPress={() => {
                if (disabled) return;

                const normalized = dayjs(date.dateString)
                  .startOf("month")
                  .format("YYYY-MM-DD");

                setCurrentMonth(normalized); // 🔥 important
                onSelect(date.dateString);
              }}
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
      <Modal visible={showPicker} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setShowPicker(false)}
          />
          <View style={styles.modalContent}>
            {/* YEAR LIST */}
            <FlatList
              data={years}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    const newDate = dayjs(currentMonth)
                      .year(item)
                      .startOf("month")
                      .format("YYYY-MM-DD");

                    setCurrentMonth(newDate);
                    setShowPicker(false);
                  }}
                  style={styles.pickerItem}
                >
                  <Text>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
    backgroundColor: Colors.lightBackground,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
  },

  headerText: {
    fontSize: fs(16),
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
    fontSize: fs(14),
    color: "#000",
  },

  selectedText: {
    color: "#fff",
    fontWeight: "600",
  },

  disabledText: {
    color: "#ccc",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
  },

  modalContent: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 12,
    maxHeight: "70%",
  },

  pickerItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
});
