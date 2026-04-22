// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// import { FeedbackModal } from "../../src/components/Orders/DeliveryFeedback";
// import { useState } from "react";

// export default function Gigs() {
//   const [showFeedback, setShowFeedback] = useState(false);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Gigs Screen</Text>

//       {/* 🔥 Button */}
//       <TouchableOpacity
//         style={styles.button}
//         onPress={() => setShowFeedback(true)}
//       >
//         <Text style={styles.buttonText}>Give Feedback</Text>
//       </TouchableOpacity>

//       {/* 🔥 Modal */}
//       <FeedbackModal
//         visible={showFeedback}
//         onClose={() => setShowFeedback(false)}
//         defaultContact="rider@example.com"
//         onSubmit={(data) => {
//           console.log("API payload:", data);
//         }}
//       />
//     </View>
//   );
// }
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   title: {
//     fontSize: 18,
//     marginBottom: 20,
//   },

//   button: {
//     backgroundColor: "#4CAF50",
//     paddingVertical: 12,
//     paddingHorizontal: 20,
//     borderRadius: 10,
//   },

//   buttonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//   },
// });



import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography } from "../../src/theme";

/* 🔥 YOUR ICONS */
import BreakFastIcon from "../../assets/png/breakfast.png";
import LunchIcon from "../../assets/png/lunch.png";
import SnaksIcon from "../../assets/png/snaks.png";
import DinnerIcon from "../../assets/png/dinner.png";
import NightFoodIcon from "../../assets/png/night-food.png";

/* ---------- HELPERS ---------- */

const formatTime = (hour) => {
  const h = hour % 12 || 12;
  const ampm = hour < 12 ? "AM" : "PM";
  return `${h}${ampm}`;
};

const generateSlots = () => {
  const slots = [];
  let start = 6;

  for (let i = 0; i < 12; i++) {
    const end = (start + 2) % 24;

    const booked = Math.floor(Math.random() * 10);

    slots.push({
      id: i,
      label: `${formatTime(start)} - ${formatTime(end)}`,
      start,
      total: 10,
      booked,
      earnings: 80 + Math.floor(Math.random() * 120),
    });

    start = end;
  }

  return slots;
};

/* ---------- MAIN ---------- */

const GigsScreen = () => {
  const [selected, setSelected] = useState(null);
  const slots = useMemo(() => generateSlots(), []);
  const currentHour = new Date().getHours();

  const bestSlot = slots.find((s) => s.booked < 5);

  return (
    <GradientScreen>
      <CommonHeader title="Gigs" />

      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        >
          {/* 🔥 HERO CARD */}
          <View style={styles.hero}>
            <View>
              <Text style={styles.heroTitle}>Today’s Earnings</Text>
              <Text style={styles.heroAmount}>₹320</Text>
              <Text style={styles.heroSub}>
                Keep going to unlock bonuses 🚀
              </Text>
            </View>

            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Active</Text>
            </View>
          </View>

          {/* 🍳 SECTIONS */}
          <Section title="Breakfast" icon={BreakFastIcon}>
            <SlotGrid {...props(slots, 0, 3, selected, setSelected, currentHour, bestSlot)} />
          </Section>

          <Section title="Lunch" icon={LunchIcon}>
            <SlotGrid {...props(slots, 3, 6, selected, setSelected, currentHour, bestSlot)} />
          </Section>

          <Section title="Snacks" icon={SnaksIcon}>
            <SlotGrid {...props(slots, 6, 8, selected, setSelected, currentHour, bestSlot)} />
          </Section>

          <Section title="Dinner" icon={DinnerIcon}>
            <SlotGrid {...props(slots, 8, 10, selected, setSelected, currentHour, bestSlot)} />
          </Section>

          <Section title="Midnight" icon={NightFoodIcon}>
            <SlotGrid {...props(slots, 10, 12, selected, setSelected, currentHour, bestSlot)} />
          </Section>
        </ScrollView>

        {/* 🔻 CTA */}
        <View style={styles.bottomBar}>
          <Text style={styles.selectedText}>
            {selected !== null
              ? "Slot selected. Ready to confirm."
              : "Select a slot to continue"}
          </Text>

          <TouchableOpacity
            disabled={selected === null}
            style={[
              styles.bookBtn,
              selected === null && { opacity: 0.5 },
            ]}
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
  bestSlot,
}) => {
  return (
    <View style={styles.grid}>
      {slots.map((slot) => {
        const isPast = slot.start < currentHour;
        const isFull = slot.booked >= slot.total;
        const isSelected = selected === slot.id;

        const available = slot.total - slot.booked;
        const percent = slot.booked / slot.total;
        const isBest = bestSlot?.id === slot.id;

        const status =
          isFull
            ? { label: "Full", color: "#DC2626" }
            : isPast
            ? { label: "Past", color: "#9CA3AF" }
            : percent > 0.7
            ? { label: "Filling Fast", color: "#F59E0B" }
            : { label: "Available", color: "#22C55E" };

        return (
          <TouchableOpacity
            key={slot.id}
            disabled={isPast || isFull}
            onPress={() => setSelected(slot.id)}
            style={[
              styles.slotCard,
              isSelected && styles.slotActive,
            ]}
          >
            {isBest && (
              <View style={styles.bestBadge}>
                <Text style={styles.bestText}>Best</Text>
              </View>
            )}

            <Text style={styles.slotTime}>{slot.label}</Text>

            <Text style={styles.earning}>
              ₹{slot.earnings} approx
            </Text>

            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${percent * 100}%`,
                    backgroundColor: status.color,
                  },
                ]}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.availableText}>
                {available} left
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: status.color },
                ]}
              >
                <Text style={styles.statusText}>
                  {status.label}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

/* ---------- SECTION ---------- */

const Section = ({ title, icon, children }) => {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.iconWrapper}>
          <Image source={icon} style={styles.sectionIcon} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
};

/* ---------- HELPER ---------- */

const props = (slots, start, end, selected, setSelected, currentHour, bestSlot) => ({
  slots: slots.slice(start, end),
  selected,
  setSelected,
  currentHour,
  bestSlot,
});

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  hero: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 2,
  },

  heroTitle: {
    fontSize: 14,
    color: "#6B7280",
  },

  heroAmount: {
    fontSize: 28,
    fontFamily: fontStyle.bold,
    color: Colors.primary,
  },

  heroSub: {
    fontSize: 12,
    color: "#6B7280",
  },

  heroBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  heroBadgeText: {
    color: "#16A34A",
    fontSize: 12,
    fontFamily: fontStyle.semiBold,
  },

  section: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 1,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.gray50,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionIcon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
  },

  sectionTitle: {
    fontSize:Typography.body,
    fontFamily: fontStyle.semiBold,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  slotCard: {
    width: "48%",
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  slotActive: {
    borderColor: Colors.primary,
    backgroundColor: "#ECFDF5",
  },

  slotTime: {
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },

  earning: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },

  progressBg: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    marginTop: 6,
  },

  progressFill: {
    height: "100%",
    borderRadius: 6,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  availableText: {
    fontSize: 11,
    color: "#6B7280",
  },

  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },

  statusText: {
    fontSize: 10,
    color: "#fff",
  },

  bestBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#22C55E",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },

  bestText: {
    fontSize: 9,
    color: "#fff",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
  },

  selectedText: {
    fontSize: 13,
    color: "#6B7280",
  },

  bookBtn: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },

  bookText: {
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },
});