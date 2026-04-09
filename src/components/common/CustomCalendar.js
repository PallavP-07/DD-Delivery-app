import React, { useMemo, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import { Calendar } from "react-native-calendars";
import dayjs from "dayjs";
import { Modal, FlatList } from "react-native";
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
const [showPicker, setShowPicker] = useState(false);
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
      key={currentMonth}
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
      <Modal visible={showPicker} transparent animationType="slide">
  <View style={styles.modalContainer}>
    <View style={styles.modalContent}>
      
      {/* YEAR LIST */}
      <FlatList
        data={Array.from({ length: 100 }, (_, i) => dayjs().year() - i)}
        keyExtractor={(item) => item.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              const newDate = dayjs()
  .year(item)
  .month(dayjs(currentMonth).month())
  .date(1)
  .format("YYYY-MM-DD")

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
    borderRadius:10,
    padding:10,
    borderWidth:1,
    borderColor:Colors.primary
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

