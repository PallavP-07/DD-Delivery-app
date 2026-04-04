import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";

import { router } from "expo-router";
import { Colors, fontStyle, Radius } from "../../src/theme";

const sizes = ["S", "M", "L", "XL", "2XL", "3XL"];

const kitData = [
  {
    id: "tshirt",
    name: "T-shirt",
    image: require("../../assets/cloth-kits/img-1.png"),
    chest: [39, 41, 42.5, 44, 45.5, 48.5],
    length: [28.5, 29, 29.5, 29.75, 30, 31],
  },
  {
    id: "shirt",
    name: "Full Shirt",
    image: require("../../assets/png/full-sleeve.png"),
    chest: [39, 41, 42.5, 44, 45.5, 48.5],
    length: [28.5, 29, 29.5, 29.75, 30, 31],
  },
  {
    id: "pants",
    name: "Pants",
    image: require("../../assets/png/pant.png"),
  },
  {
    id: "raincoat",
    name: "Raincoat",
    image: require("../../assets/png/rain-cote.png"),
  },
  {
    id: "bag",
    name: "Bag",
    image: require("../../assets/png/bag.png"),
    isBoolean: true,
  },
];

const DeliveryKitForm = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [selection, setSelection] = useState({});
  const [style, setStyle] = useState("full");

  /* ---------------- SELECT SIZE ---------------- */
  const selectSize = (id, size) => {
    setSelection((prev) => ({
      ...prev,
      [id]: { ...prev[id], size },
    }));
  };

  /* ---------------- TOGGLE BAG ---------------- */
  const toggleBag = () => {
    setSelection((prev) => ({
      ...prev,
      bag: { selected: !prev?.bag?.selected },
    }));
  };

  /* ---------------- SAVE ITEM ---------------- */
  const saveItem = () => {
    if (!selectedItem) return;
    if (selectedItem?.hasStyle) {
      setSelection((prev) => ({
        ...prev,
        [selectedItem.id]: {
          ...prev[selectedItem.id],
          style,
        },
      }));
    }

    setSelectedItem(null);
  };

  /* ---------------- FINAL SUBMIT ---------------- */
  const handleSubmit = () => {
    const payload = Object.keys(selection).map((key) => ({
      type: key,
      ...selection[key],
    }));

    console.log("FINAL PAYLOAD:", payload);
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle="DearDabba Delivery KIT">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* -------- LIST -------- */}
          {!selectedItem &&
            kitData.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.listCard}
                onPress={() =>
                  item.isBoolean ? toggleBag() : setSelectedItem(item)
                }
              >
                <Image source={item.image} style={styles.icon} />

                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.subText}>
                    {item.isBoolean
                      ? selection?.bag?.selected
                        ? "Selected"
                        : "Tap to select"
                      : "Choose your size"}
                  </Text>
                </View>

                {/* Selected indicator */}
                {selection[item.id] && (
                  <Text style={{ color: Colors.primary }}>✔</Text>
                )}
              </TouchableOpacity>
            ))}

          {/* -------- DETAIL -------- */}
          {selectedItem && (
            <View style={styles.detailCard}>
              <Image source={selectedItem.image} style={styles.bigImage} />
              {/* TABLE */}
              {selectedItem.chest && (
                <>
                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>Size</Text>
                    {sizes.map((s) => (
                      <Text key={s} style={styles.tableValue}>
                        {s}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>Chest</Text>
                    {selectedItem.chest.map((c, i) => (
                      <Text key={i} style={styles.tableValue}>
                        {c}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>Length</Text>
                    {selectedItem.length.map((l, i) => (
                      <Text key={i} style={styles.tableValue}>
                        {l}
                      </Text>
                    ))}
                  </View>
                </>
              )}

              {/* SIZE */}
              <Text style={styles.sizeTitle}>Select Your Size</Text>

              <View style={styles.sizeRow}>
                {sizes.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.sizeChip,
                      selection[selectedItem.id]?.size === s &&
                        styles.activeSize,
                    ]}
                    onPress={() => selectSize(selectedItem.id, s)}
                  >
                    <Text
                      style={{
                        color:
                          selection[selectedItem.id]?.size === s
                            ? "#fff"
                            : "#000",
                      }}
                    >
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* BUTTONS */}
              <TouchableOpacity style={styles.nextBtn} onPress={saveItem}>
                <Text style={{ color: "#fff" }}>Next</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FINAL SUBMIT */}
          {!selectedItem && (
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Text style={{ color: "#fff" }}>Submit</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default DeliveryKitForm;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  listCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginBottom: 12,
  },

  icon: {
    width: 50,
    height: 50,
    marginRight: 12,
    objectFit: "contain",
  },

  itemTitle: {
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },

  subText: {
    fontSize: 12,
    color: "#666",
  },

  detailCard: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
  },

  bigImage: {
    width: "100%",
    height: 180,
    resizeMode: "contain",
  },

  row: {
    flexDirection: "row",
    marginTop: 10,
  },

  styleBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#eee",
    marginHorizontal: 4,
    alignItems: "center",
  },

  activeStyle: {
    backgroundColor: Colors.primary,
  },

  tableRow: {
    flexDirection: "row",
    marginTop: 6,
  },

  tableLabel: {
    width: 80,
    fontSize: 13,
    color: "#666",
  },

  tableValue: {
    flex: 1,
    textAlign: "center",
    fontSize: 13,
  },

  sizeTitle: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: fontStyle.medium,
  },

  sizeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },

  sizeChip: {
    padding: 12,
    borderRadius: Radius.round,
    backgroundColor: Colors.gray200,
  },

  activeSize: {
    backgroundColor: Colors.primary,
  },

  nextBtn: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  submitBtn: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
});
