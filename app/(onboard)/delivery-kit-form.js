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
import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import { useAuthStore } from "../../src/store/authStore";

const sizes = ["S", "M", "L", "XL", "2XL", "3XL"];

const kitData = [
  {
    id: "tshirt",
    name: "T-shirt",
    image: require("../../assets/png/t-shirt.png"),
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
    id: "jacket",
    name: "Jacket",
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

  const {
    submitDeliveryKit,
    loading,
    address,
    submitDeliveryKitAddress,
    selection,
    setSelection,
  } = useOnboardingStore();
  const { user } = useAuthStore();
  const { resetSelection } = useOnboardingStore.getState();

  /* ---------------- SELECT SIZE ---------------- */

  const selectSize = (id, size) => {
    setSelection((prev) => ({
      ...prev,
      [id]: {
        size,
        selected: true,
      },
    }));
  };

  /* ---------------- TOGGLE BAG ---------------- */
  const toggleBag = () => {
    setSelection((prev) => ({
      ...prev,
      bag: {
        selected: !prev?.bag?.selected,
      },
    }));
  };

  /* ---------------- SAVE ITEM ---------------- */
  const saveItem = () => {
    setSelectedItem(null);
  };

  /* ---------------- FINAL PAYLOAD ---------------- */
  const handleSubmit = async () => {
    try {
      const kitPayload = Object.keys(selection)
        .filter((key) => selection[key]?.selected)
        .map((key) => {
          const item = selection[key];

          return item.size
            ? { type: key, size: item.size, selected: true }
            : { type: key, selected: true };
        });

      const addressPayload = {
        agent_id: user.id,
        mobile_number: address.mobile,
        address: address.address,
        pincode: address.pincode,
        city: address.city,
        state: address.state,
      };
      await Promise.all([
        submitDeliveryKit(kitPayload),
        submitDeliveryKitAddress(addressPayload),
      ]);

      Toast.show({
        type: "success",
        text1: "Request submitted 🎉",
      });
      resetSelection();
      setTimeout(() => {
        router.back();
      }, 500);
    } catch (error) {
      console.log(error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    }
  };

  const isAnySelected = Object.keys(selection).some(
    (key) => selection[key]?.selected,
  );

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle="DearDabba Delivery KIT">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* -------- LIST -------- */}
          {!selectedItem &&
            kitData.map((item) => {
              const selected = selection[item.id];

              return (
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
                          ? "Added ✔"
                          : "Tap to add"
                        : selected?.size
                          ? `Selected: ${selected.size} ✔`
                          : "Choose your size"}
                    </Text>
                  </View>

                  {selected?.selected && (
                    <Text style={{ color: Colors.primary }}>✔</Text>
                  )}
                </TouchableOpacity>
              );
            })}

          {/* -------- DETAIL -------- */}
          {selectedItem && (
            <View style={styles.detailCard}>
              <Image source={selectedItem.image} style={styles.bigImage} />

              {/* SIZE TABLE */}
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

              {/* SIZE SELECT */}
              {!selectedItem.isBoolean && (
                <>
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
                </>
              )}

              {/* DONE BUTTON */}
              <TouchableOpacity style={styles.nextBtn} onPress={saveItem}>
                <Text style={{ color: "#fff" }}>Done</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.addressBtn}
            onPress={() => router.push("/kit-delivery-address")}
          >
            <Text style={styles.addressText}>
              {address ? `${address.city} ✔` : "Enter Delivery Address"}
            </Text>
          </TouchableOpacity>
          {/* -------- FINAL SUBMIT -------- */}
          {!selectedItem && (
            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!isAnySelected || loading) && { backgroundColor: "#ccc" },
              ]}
              disabled={!isAnySelected || loading || !address}
              onPress={handleSubmit}
            >
              <Text style={{ color: "#fff" }}>
                {loading ? "Submitting..." : "Submit"}
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default DeliveryKitForm;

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
    resizeMode: "contain",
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
  addressBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
  },

  addressText: {
    color: Colors.primary,
    fontFamily: fontStyle.medium,
    textAlign: "center",
  },
});
