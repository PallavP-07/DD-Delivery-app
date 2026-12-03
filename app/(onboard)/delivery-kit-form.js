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
import { useTranslation } from "react-i18next";
import { fs } from "../../src/utils/scale";

const sizes = ["S", "M", "L", "XL", "2XL", "3XL"];

const kitData = [
  {
    id: "tshirt",
    name: "kit_tshirt",
    image: require("../../assets/png/t-shirt.png"),
    chest: [39, 41, 42.5, 44, 45.5, 48.5],
    length: [28.5, 29, 29.5, 29.75, 30, 31],
  },
  {
    id: "shirt",
    name: "kit_full_shirt",
    image: require("../../assets/png/full-sleeve.png"),
    chest: [39, 41, 42.5, 44, 45.5, 48.5],
    length: [28.5, 29, 29.5, 29.75, 30, 31],
  },
  {
    id: "jacket",
    name: "kit_jacket",
    image: require("../../assets/png/full-sleeve.png"),
    chest: [39, 41, 42.5, 44, 45.5, 48.5],
    length: [28.5, 29, 29.5, 29.75, 30, 31],
  },
  {
    id: "pants",
    name: "kit_pants",
    image: require("../../assets/png/pant.png"),
  },
  {
    id: "raincoat",
    name: "kit_raincoat",
    image: require("../../assets/png/rain-cote.png"),
  },
  {
    id: "bag",
    name: "kit_bag",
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
  const { t } = useTranslation();

  const selectSize = (id, size) => {
    setSelection((prev) => ({
      ...prev,
      [id]: {
        size,
        selected: true,
      },
    }));
  };

  const toggleBag = () => {
    setSelection((prev) => ({
      ...prev,
      bag: {
        selected: !prev?.bag?.selected,
      },
    }));
  };

  const saveItem = () => {
    setSelectedItem(null);
  };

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
        agent_id: user?.id,
        mobile_number: String(address?.mobile_number || "").trim(),
        address: String(address?.address || "").trim(),
        pincode: String(address?.pincode || "").trim(),
        city: String(address?.city || "").trim(),
        state: String(address?.state || "").trim(),
      };

      if (
        !addressPayload.agent_id ||
        !addressPayload.mobile_number ||
        !addressPayload.address ||
        !addressPayload.pincode ||
        !addressPayload.city ||
        !addressPayload.state
      ) {
        console.log("Invalid address payload =>", addressPayload);
        Toast.show({
          type: "error",
          text1: "Please complete delivery address properly",
        });
        return;
      }

      console.log("Final address payload =>", addressPayload);
      console.log("Final kit payload =>", kitPayload);

      await Promise.all([
        submitDeliveryKit(kitPayload),
        submitDeliveryKitAddress(addressPayload),
      ]);

      Toast.show({
        type: "success",
        text1: `${t("request_submitted")}`,
      });

      resetSelection();

      setTimeout(() => {
        router.back();
      }, 500);
    } catch (error) {
      console.log("Delivery kit submit error =>", error);
      Toast.show({
        type: "error",
        text1: `${t("something_wrong")}`,
      });
    }
  };

  const isAnySelected = Object.keys(selection).some(
    (key) => selection[key]?.selected,
  );

  const hasValidAddress =
    !!address?.mobile_number &&
    !!address?.address &&
    !!address?.pincode &&
    !!address?.city &&
    !!address?.state;

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.8} headerTitle={t("delivery_kit_title")}>
        <ScrollView showsVerticalScrollIndicator={false}>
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
                    <Text style={styles.itemTitle}>{t(item.name)}</Text>

                    <Text style={styles.subText}>
                      {item.isBoolean
                        ? selection?.bag?.selected
                          ? `${t("kit_added")}`
                          : `${t("kit_tap_to_add")}`
                        : selected?.size
                          ? `${t("kit_selected_size", { size: selected.size })}`
                          : `${t("kit_choose_size")}`}
                    </Text>
                  </View>

                  {selected?.selected && (
                    <Text style={{ color: Colors.primary }}>✔</Text>
                  )}
                </TouchableOpacity>
              );
            })}

          {selectedItem && (
            <View style={styles.detailCard}>
              <Image source={selectedItem.image} style={styles.bigImage} />

              {selectedItem.chest && (
                <>
                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>{t("size")}</Text>
                    {sizes.map((s) => (
                      <Text key={s} style={styles.tableValue}>
                        {s}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>{t("chest")}</Text>
                    {selectedItem.chest.map((c, i) => (
                      <Text key={i} style={styles.tableValue}>
                        {c}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.tableRow}>
                    <Text style={styles.tableLabel}>{t("length")}</Text>
                    {selectedItem.length.map((l, i) => (
                      <Text key={i} style={styles.tableValue}>
                        {l}
                      </Text>
                    ))}
                  </View>
                </>
              )}

              {!selectedItem.isBoolean && (
                <>
                  <Text style={styles.sizeTitle}>{t("select_size")}</Text>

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

              <TouchableOpacity style={styles.nextBtn} onPress={saveItem}>
                <Text style={{ color: "#fff" }}>{t("done")}</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.addressBtn}
            onPress={() => router.push("/kit-delivery-address")}
          >
            <Text style={styles.addressText}>
              {hasValidAddress
                ? `${address.city}, ${address.state} ✔`
                : `${t("enter_delivery_address")}`}
            </Text>
          </TouchableOpacity>

          {!selectedItem && (
            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!isAnySelected || loading || !hasValidAddress) && {
                  backgroundColor: "#ccc",
                },
              ]}
              disabled={!isAnySelected || loading || !hasValidAddress}
              onPress={handleSubmit}
            >
              <Text style={{ color: "#fff" }}>
                {loading ? `${t("submitting")}` : `${t("submit")}`}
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
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
  },

  subText: {
    fontSize: fs(12),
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
    fontSize: fs(13),
    color: "#666",
  },

  tableValue: {
    flex: 1,
    textAlign: "center",
    fontSize: fs(13),
  },

  sizeTitle: {
    marginTop: 12,
    fontSize: fs(14),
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
