import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { Colors, fontStyle, Typography, Spacing } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";

const data = [
  {
    id: "1",
    name: "Hamza Ali",
    address: "201/D, Annata Apts, Near Jal Bhavan, Andheri 400069",
    time: "Yesterday, 09:00PM",
    items: "Aloo tiki (1), Chicken Masala (1)",
    amount: "400",
    orderId: "998070",
  },
  {
    id: "2",
    name: "Ali Khan",
    address: "45/B, Green Valley, Opposite City Park, Mumbai 400070",
    time: "Today, 08:30PM",
    items: "Paneer Tikka (2), Butter Chicken (1)",
    amount: "400",
    orderId: "998071",
  },
  {
    id: "3",
    name: "Ali Khan",
    address: "45/B, Green Valley, Opposite City Park, Mumbai 400070",
    time: "Yesterday, 08:30 PM",
    items: "Aloo Tikki (1), Chicken Curry (1)",
    amount: "450",
    orderId: "998072",
  },
  {
    id: "4",
    name: "Ayesha Khan",
    address: "45/A, Blue Sky Residency, Near City Mall, Mumbai 400070",
    time: "Today, 08:15 PM",
    items: "Paneer Tikka (2), Chicken Biryani (1)",
    amount: "550",
    orderId: "998071",
  },
];

const CashCollectedScreen = () => {
  const renderItem = ({ item }) => (
    <OrderCard item={item} onPress={() => console.log(item.id)} />
  );

  return (
    <GradientScreen>
      <CommonHeader title={"Customer Tips"} />

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </GradientScreen>
  );
};

export default CashCollectedScreen;

const OrderCard = ({ item, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {/* TOP */}
      <View style={styles.rowBetween}>
        <Text style={styles.addressTitle}>
          <Ionicons
            name="location-outline"
            color={Colors.darkGreen}
            size={20}
          />{" "}
          Delivery At
        </Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>

      <Text style={styles.address}>{item.address}</Text>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* BOTTOM */}
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.items}>{item.items}</Text>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.orderId}>Order ID- {item.orderId}</Text>
          <Text style={styles.amount}>Tips: {item.amount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,

    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  addressTitle: {
    fontSize: Typography.small,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    alignItems: "center",
  },

  time: {
    fontSize: Typography.small,
    color: Colors.darkGreen,
  },

  address: {
    marginTop: 4,
    fontSize: Typography.small,
    color: "#6B7280",
  },

  divider: {
    height: 1,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: Colors.gray300,
    borderStyle: "dashed",
  },

  name: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  items: {
    fontSize: Typography.small,
    color: "#6B7280",
    marginTop: 2,
  },

  orderId: {
    fontSize: Typography.small,
    color: "#6B7280",
  },

  amount: {
    fontSize: Typography.body,
    fontFamily: fontStyle.bold,
    color: Colors.primary, // green
    marginTop: 2,
  },
});
