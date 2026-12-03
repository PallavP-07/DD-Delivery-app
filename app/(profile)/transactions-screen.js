import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import { useWalletStore } from "../../src/store/walletStore";
import { useScreenRefresh } from "../../src/hooks/useSmartRefresh";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

const TransactionsScreen = () => {
  const [activeTab, setActiveTab] = useState("withdraw");
  const [loadingMore, setLoadingMore] = useState(false);

  const onEndReachedCalledDuringMomentum = useRef(false);

  const {
    withdrawHistory,
    depositHistory,
    withdrawPage,
    depositPage,
    withdrawTotalPages,
    depositTotalPages,
    getWithdrawHistory,
    getDepositHistory,
  } = useWalletStore();

  /* ---------------- INIT ---------------- */

  const fetchAll = useCallback(async () => {
    await Promise.all([getWithdrawHistory(1), getDepositHistory(1)]);
  }, [getWithdrawHistory, getDepositHistory]);

  const { refreshing, loading, onRefresh } = useScreenRefresh({
    fetchFn: fetchAll,
  });
  /* ---------------- HELPERS ---------------- */

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getTxnId = (item) => {
    if (item.transaction_id) {
      return item.transaction_id.split("_").pop();
    }
    return `TXN-${item.id}`;
  };

  /* ---------------- LOAD MORE ---------------- */

  const loadMore = async () => {
    if (loadingMore || refreshing) return;

    if (activeTab === "withdraw") {
      if (!withdrawTotalPages || withdrawPage >= withdrawTotalPages) return;

      setLoadingMore(true);
      try {
        await getWithdrawHistory(withdrawPage + 1);
      } finally {
        setLoadingMore(false);
      }
    } else {
      if (!depositTotalPages || depositPage >= depositTotalPages) return;

      setLoadingMore(true);
      try {
        await getDepositHistory(depositPage + 1);
      } finally {
        setLoadingMore(false);
      }
    }
  };

  const data = activeTab === "withdraw" ? withdrawHistory : depositHistory;

  /* ---------------- CARD ---------------- */

  const TransactionCard = ({ item }) => {
    const isWithdraw = activeTab === "withdraw";

    return (
      <View style={styles.card}>
        {/* ICON */}
        <View
          style={[styles.iconBox, isWithdraw ? styles.redBg : styles.greenBg]}
        >
          <Ionicons
            name={isWithdraw ? "arrow-up" : "arrow-down"}
            size={18}
            color={isWithdraw ? "#dc2626" : "#16a34a"}
          />
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={styles.title}>
            {isWithdraw ? "Payout Request" : "Deposit"}
          </Text>

          <Text style={styles.txnId}>ID: {getTxnId(item)}</Text>

          <Text style={styles.sub}>{formatDate(item.created_at)}</Text>
        </View>

        {/* RIGHT */}
        <View style={styles.right}>
          <Text
            style={[styles.amount, isWithdraw ? styles.debit : styles.credit]}
          >
            {isWithdraw ? "-" : "+"}₹{item.amount}
          </Text>

          <View
            style={[
              styles.statusChip,
              item.status === "pending" ? styles.pendingBg : styles.doneBg,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.status === "pending"
                  ? styles.pendingText
                  : styles.doneText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <GradientScreen>
        <CommonHeader title="Transactions" />
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#16a34a" />
        </View>
      </GradientScreen>
    );
  }
  /* ---------------- RENDER ---------------- */

  return (
    <GradientScreen>
      <CommonHeader
        title="Transactions"
        onBackPress={() => router.push("/(tabs)/profile")}
      />

      <View style={{ flex: 1, padding: 16 }}>
        {/* TABS */}
        <View style={styles.tabs}>
          {["withdraw", "deposit"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[styles.tabText, activeTab === tab && styles.activeText]}
              >
                {tab === "withdraw" ? "Withdrawals" : "Deposits"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* LIST */}
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 12,
            paddingBottom: 40,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#16a34a"]}
            />
          }
          renderItem={({ item }) => <TransactionCard item={item} />}
          onEndReached={() => {
            if (!onEndReachedCalledDuringMomentum.current) {
              loadMore();
              onEndReachedCalledDuringMomentum.current = true;
            }
          }}
          onMomentumScrollBegin={() => {
            onEndReachedCalledDuringMomentum.current = false;
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore && data.length > 0 ? (
              <View style={{ paddingVertical: 16 }}>
                <ActivityIndicator size="small" color="#16a34a" />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No transactions found</Text>
          }
        />
      </View>
    </GradientScreen>
  );
};

export default TransactionsScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: "#E8F5E9",
    borderRadius: 14,
    padding: 4,
    marginTop: 10,
  },

  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  activeTab: {
    backgroundColor: "#fff",
  },

  tabText: {
    fontSize: fs(14),
    color: "#777",
    fontWeight: "600",
  },

  activeText: {
    color: "#16a34a",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    elevation: 3,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  greenBg: {
    backgroundColor: "#DCFCE7",
  },

  redBg: {
    backgroundColor: "#FEE2E2",
  },

  content: {
    flex: 1,
  },

  title: {
    fontSize: fs(15),
    fontWeight: "700",
    color: "#111",
  },

  txnId: {
    fontSize: fs(11),
    color: "#999",
    marginTop: 2,
  },

  sub: {
    fontSize: fs(12),
    color: "#777",
    marginTop: 2,
  },

  right: {
    alignItems: "flex-end",
  },

  amount: {
    fontSize: fs(16),
    fontWeight: "800",
  },

  credit: {
    color: "#16a34a",
  },

  debit: {
    color: "#dc2626",
  },

  statusChip: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },

  pendingBg: {
    backgroundColor: "#FEF3C7",
  },

  doneBg: {
    backgroundColor: "#DCFCE7",
  },

  pendingText: {
    color: "#d97706",
    fontSize: fs(11),
  },

  doneText: {
    color: "#16a34a",
    fontSize: fs(11),
  },

  empty: {
    textAlign: "center",
    marginTop: 50,
    color: "#999",
  },
});
