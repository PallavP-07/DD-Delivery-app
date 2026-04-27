import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle } from "../../src/theme";
import { useGigsStore } from "../../src/store/gigsStore";

/* ICONS */
import BreakFastIcon from "../../assets/png/breakfast.png";
import LunchIcon from "../../assets/png/lunch.png";
import SnaksIcon from "../../assets/png/snaks.png";
import DinnerIcon from "../../assets/png/dinner.png";
import NightFoodIcon from "../../assets/png/night-food.png";
import Toast from "react-native-toast-message";

/* ---------- HELPERS ---------- */

const formatTime = (t) => {
  let h = parseInt(t.split(":")[0]);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}${ampm}`;
};

const formatRange = (s, e) => `${formatTime(s)} - ${formatTime(e)}`;

const getType = (h) => {
  if (h >= 6 && h < 10) return "Breakfast";
  if (h >= 10 && h < 14) return "Lunch";
  if (h >= 14 && h < 18) return "Snacks";
  if (h >= 18 && h < 22) return "Dinner";
  return "Midnight";
};

/* ---------- MAIN ---------- */

const GigsScreen = () => {
  const { slots, myBookings, getSlots, getMyBookings, bookSlot, cancelSlot } =
    useGigsStore();

  const [selected, setSelected] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const currentHour = new Date().getHours();

  useEffect(() => {
    getSlots(today);
    getMyBookings();
  }, []);

  /* BOOKED CHECK (NEW STRUCTURE FIX) */
  const isBooked = (slot) =>
    myBookings.some(
      (b) =>
        b.start_time === slot.start_time &&
        b.end_time === slot.end_time &&
        b.date === slot.date,
    );

  /* GROUP */
  const grouped = useMemo(() => {
    const map = {
      Breakfast: [],
      Lunch: [],
      Snacks: [],
      Dinner: [],
      Midnight: [],
    };

    slots.forEach((s) => {
      const h = parseInt(s.start_time);
      map[getType(h)].push(s);
    });

    return map;
  }, [slots]);

  /* ACTIONS */

  const handleBook = async () => {
    try {
      const res = await bookSlot(selected);
      setSelected(null);
      console.log("Booking response:", res); // Debug log
      Alert.alert("Success", "Slot booked successfully ✅");
      Toast.show({
        type: "success",
        text1: "Slot booked successfully ✅",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: `${error.message || "Booking failed ❌"}`,
      });
    }
  };

  const handleCancel = async (slot) => {
    try {
      await cancelSlot(slot.id);
      Alert.alert("Cancelled", "Slot removed");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: `${error.message || "Cancellation failed ❌"}`,
      });
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Gigs" />

      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          {Object.entries(grouped).map(([title, list]) => (
            <Section key={title} title={title} icon={getIcon(title)}>
              {list.length === 0 ? (
                <Text style={styles.emptyText}>
                  Slots will be available soon
                </Text>
              ) : (
                <SlotGrid
                  slots={list}
                  {...{
                    selected,
                    setSelected,
                    currentHour,
                    isBooked,
                    handleCancel,
                  }}
                />
              )}
            </Section>
          ))}

          {/* 🔻 MY BOOKINGS (UPDATED UI) */}
          {myBookings.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>My Bookings</Text>

              {myBookings.map((b) => (
                <View key={b.id} style={styles.bookingCard}>
                  <View>
                    <Text style={styles.bookingTime}>
                      {formatRange(b.start_time, b.end_time)}
                    </Text>
                    {/* <Text style={styles.bookingSub}>
                      {b.booked_count}/{b.slot_limit} booked
                    </Text> */}
                  </View>

                  <TouchableOpacity onPress={() => handleCancel(b)}>
                    <Ionicons name="trash" size={18} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* CTA */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            disabled={!selected}
            style={[styles.bookBtn, !selected && { opacity: 0.5 }]}
            onPress={handleBook}
          >
            <Text style={styles.bookText}>Confirm Slot</Text>
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreen>
  );
};

export default GigsScreen;

/* ---------- SLOT GRID ---------- */

const SlotGrid = ({
  slots,
  selected,
  setSelected,
  currentHour,
  isBooked,
  handleCancel,
}) => {
  return (
    <View style={styles.grid}>
      {slots.map((slot) => {
        const start = parseInt(slot.start_time);
        const end = parseInt(slot.end_time);

        const isPast = end <= currentHour;
        const isFull = slot.available === 0;
        const booked = isBooked(slot);
        const percent = slot.booked_count / slot.slot_limit;

        let tag = "Available";
        let color = "#22C55E";

        if (booked) {
          tag = "Booked";
          color = "#2563EB";
        } else if (isFull) {
          tag = "Full";
          color = "#DC2626";
        } else if (isPast) {
          tag = "Closed";
          color = "#9CA3AF";
        } else if (percent > 0.7) {
          tag = "Filling Fast";
          color = "#F59E0B";
        }

        return (
          <View key={slot.id} style={styles.slotCard}>
            {/* TOP */}
            <View style={styles.rowBetween}>
              <Text style={styles.slotTime}>
                {formatRange(slot.start_time, slot.end_time)}
              </Text>

              <View style={[styles.tag, { backgroundColor: color }]}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            </View>

            {/* COUNT */}
            <Text style={styles.countText}>
              {slot.booked_count} / {slot.slot_limit} booked
            </Text>

            {/* PROGRESS */}
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${percent * 100}%`, backgroundColor: color },
                ]}
              />
            </View>

            {/* ACTION */}
            {!booked && !isFull && !isPast && (
              <TouchableOpacity
                style={styles.selectBtn}
                onPress={() => setSelected(slot.id)}
              >
                <Text style={styles.selectText}>Book</Text>
              </TouchableOpacity>
            )}

            {/* {booked && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => handleCancel(slot)}
              >
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            )} */}
          </View>
        );
      })}
    </View>
  );
};

/* ---------- SECTION ---------- */

const Section = ({ title, icon, children }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Image source={icon} style={styles.icon} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {children}
  </View>
);

const getIcon = (t) => {
  if (t === "Breakfast") return BreakFastIcon;
  if (t === "Lunch") return LunchIcon;
  if (t === "Snacks") return SnaksIcon;
  if (t === "Dinner") return DinnerIcon;
  return NightFoodIcon;
};

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  section: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  icon: {
    width: 32,
    height: 32,
    marginRight: 8,
    objectFit: "contain",
  },

  sectionTitle: { fontSize: 15, fontFamily: fontStyle.semiBold },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  slotCard: {
    width: "48%",
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  slotTime: { fontSize: 13, fontFamily: fontStyle.semiBold },

  countText: { fontSize: 11, color: "#6B7280", marginTop: 4 },

  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },

  tagText: { fontSize: 10, color: "#fff", fontWeight: "600" },

  progressBg: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    marginTop: 6,
  },

  progressFill: { height: "100%", borderRadius: 6 },

  selectBtn: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    padding: 6,
    borderRadius: 6,
    alignItems: "center",
  },

  selectText: { fontSize: 11, color: "#fff", fontWeight: "600" },

  cancelBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#DC2626",
    padding: 4,
    borderRadius: 10,
  },

  bookingCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 10,
  },

  bookingTime: { fontSize: 13, fontFamily: fontStyle.semiBold },

  bookingSub: { fontSize: 11, color: "#6B7280" },

  emptyText: { fontSize: 12, color: "#9CA3AF" },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },

  bookBtn: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  bookText: { color: "#fff" },
});
