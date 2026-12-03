import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, fontStyle } from "../../src/theme";
import CommonHeader from "../../src/components/common/stackHeader";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

/* ================= DUMMY DATA ================= */

const DUMMY_NOTIFICATIONS = [
  {
    id: 1,
    message: "Order Delivered",
    description: "Your order #1234 has been delivered successfully",
    created_at: new Date(),
    is_read: false,
  },
  {
    id: 2,
    message: "New Order Assigned",
    description: "You have received a new delivery order",
    created_at: new Date(),
    is_read: true,
  },
];

/* ================= FORMAT DATE ================= */

const formatDateTime = (dateString) => {
  const date = new Date(dateString);

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const day = date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return { time, date: day };
};

const NotificationScreen = () => {
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  /* ================= REFRESH ================= */

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    // simulate API delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  /* ================= ACTIONS ================= */

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)),
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  /* ================= ITEM ================= */

  const renderItem = ({ item }) => {
    const isSelected = selectedId === item.id;
    const isRead = item.is_read;
    const { time, date } = formatDateTime(item.created_at);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.itemWrapper}
        onPress={() => setSelectedId(isSelected ? null : item.id)}
      >
        <View style={styles.row}>
          {/* ICON */}
          <View style={styles.icon}>
            <Ionicons
              name="notifications"
              size={18}
              color={isRead ? "#bbb" : "#4CAF50"}
            />
          </View>

          {/* TEXT */}
          <View style={styles.textContainer}>
            <Text style={[styles.message, !isRead && styles.bold]}>
              {item.message}
            </Text>

            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>

            <Text style={styles.meta}>
              {time} • {date}
            </Text>
          </View>
        </View>

        {/* ACTIONS */}
        {isSelected && (
          <View style={styles.actions}>
            {!isRead && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.readBtn]}
                onPress={() => markAsRead(item.id)}
              >
                <Ionicons
                  name="checkmark-done-outline"
                  size={16}
                  color="#fff"
                />
                <Text style={styles.actionText}> Mark as Read</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => {
                deleteNotification(item.id);
                setSelectedId(null);
              }}
            >
              <Ionicons name="trash-outline" size={16} color="#fff" />
              <Text style={styles.actionText}> Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  /* ================= EMPTY ================= */

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Ionicons name="notifications-off-outline" size={60} color="#aaa" />
      <Text style={styles.emptyText}>No notifications yet</Text>
    </View>
  );

  return (
    <LinearGradient colors={["#6CC24A", "#E8F5E9"]} style={{ flex: 1 }}>
      <View style={styles.container}>
        <CommonHeader title="Notifications" onBackPress={() => router.back()} />

        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </LinearGradient>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 50,
  },

  /* ===== LIST ITEM ===== */
  itemWrapper: {
    paddingVertical: 14,
    borderBottomWidth: 0.6,
    borderColor: "#E5E7EB",
  },

  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  /* ===== ICON ===== */
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  /* ===== TEXT ===== */
  textContainer: {
    flex: 1,
  },

  message: {
    fontSize: fs(14),
    color: "#111827",
    fontFamily: fontStyle.medium,
  },

  bold: {
    fontFamily: fontStyle.semiBold,
  },

  description: {
    fontSize: fs(12),
    color: "#6B7280",
    marginTop: 3,
    lineHeight: 16,
  },

  meta: {
    fontSize: fs(11),
    color: Colors.primary,
    marginTop: 5,
    fontFamily: fontStyle.medium,
  },

  /* ===== ACTION BUTTONS ===== */
  actions: {
    flexDirection: "row",
    marginTop: 10,
    justifyContent: "flex-end",
    gap: 10,
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  readBtn: {
    backgroundColor: Colors.primary, // green
  },

  deleteBtn: {
    backgroundColor: "#EF4444", // red
  },

  actionText: {
    color: "#fff",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  /* ===== EMPTY STATE ===== */
  empty: {
    marginTop: 100,
    alignItems: "center",
  },

  emptyText: {
    marginTop: 10,
    color: "#6B7280",
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },
});
