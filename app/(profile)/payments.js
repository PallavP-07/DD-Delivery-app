import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { payoutApi } from "../../src/api/walletApi";

import {
  Typography,
  LineHeight,
  LetterSpacing,
  fontStyle,
  Colors,
} from "../../src/theme/index";

const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];

const money = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (value) =>
  String(value || "")
    .toLowerCase()
    .trim();

const getStatusTheme = (status) => {
  const value = getStatus(status);

  if (["completed", "success", "paid"].includes(value)) {
    return {
      label: "Completed",
      color: Colors.success,
      background: Colors.green50,
      icon: "checkmark-circle",
    };
  }

  if (["pending", "processing", "queued"].includes(value)) {
    return {
      label: value === "processing" ? "Processing" : "Pending",
      color: Colors.warning,
      background: "#FFF8E8",
      icon: "time",
    };
  }

  if (["failed", "rejected", "cancelled"].includes(value)) {
    return {
      label: value === "rejected" ? "Rejected" : "Failed",
      color: Colors.danger,
      background: "#FFF0F0",
      icon: "close-circle",
    };
  }

  return {
    label: status || "Unknown",
    color: Colors.gray700,
    background: Colors.gray100,
    icon: "ellipse-outline",
  };
};

const extractPayouts = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.data)) return data.data.data;
  if (Array.isArray(data?.payouts)) return data.payouts;
  if (Array.isArray(data?.results)) return data.results;

  return null;
};

const getAmount = (item) => item?.amount ?? item?.total_amount ?? 0;

const getPayoutNumber = (item) =>
  item?.payout_reference ||
  item?.payout_number ||
  (item?.id != null ? `#${item.id}` : "—");

const getTransactionId = (item) =>
  item?.razorpay_payout_id || item?.bank_utr_no || item?.transaction_id || "—";

const getBankDetails = (item) => item?.bank_details || item?.bank_detils || {};

function StatusBadge({ status }) {
  const theme = getStatusTheme(status);

  return (
    <View style={[styles.statusBadge, { backgroundColor: theme.background }]}>
      <View style={[styles.statusDot, { backgroundColor: theme.color }]} />
      <Text style={[styles.statusText, { color: theme.color }]}>
        {theme.label}
      </Text>
    </View>
  );
}

function SectionHeading({ title, icon }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionHeadingIcon}>
        <Ionicons name={icon} size={17} color={Colors.darkGreen} />
      </View>
      <Text style={styles.sectionHeadingText}>{title}</Text>
    </View>
  );
}

function DetailRow({ label, value, last = false, copyable = false }) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "Not available"
      : String(value);

  const copyValue = () => {
    // Intentionally no clipboard dependency.
    // Values remain selectable by the user.
  };

  return (
    <View style={[styles.detailRow, last && styles.noBorder]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text selectable style={styles.detailValue}>
        {displayValue}
      </Text>
    </View>
  );
}

function PayoutCard({ item, onPress }) {
  const statusTheme = getStatusTheme(item.status);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.payoutCard,
        pressed && styles.payoutCardPressed,
      ]}
    >
      <View style={styles.cardTopRow}>
        <View style={styles.amountIcon}>
          <Ionicons name="wallet-outline" size={21} color={Colors.darkGreen} />
        </View>

        <View style={styles.amountBlock}>
          <Text style={styles.amountLabel}>Payout amount</Text>
          <Text style={styles.amountValue}>
            {money(getAmount(item), item.currency || "INR")}
          </Text>
        </View>

        <StatusBadge status={item.status} />
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardMetaRow}>
        <View style={styles.metaBlock}>
          <View style={styles.metaLabelRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={Colors.textMuted}
            />
            <Text style={styles.metaLabel}>Date & time</Text>
          </View>
          <Text style={styles.metaValue}>
            {formatDateTime(item.created_at || item.createdAt)}
          </Text>
        </View>

        <View style={styles.metaBlock}>
          <View style={styles.metaLabelRow}>
            <Ionicons
              name="receipt-outline"
              size={14}
              color={Colors.textMuted}
            />
            <Text style={styles.metaLabel}>Transaction ID</Text>
          </View>
          <Text
            style={styles.transactionId}
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            {getTransactionId(item)}
          </Text>
        </View>

        <View style={styles.openIcon}>
          <Ionicons name="chevron-forward" size={17} color={Colors.darkGreen} />
        </View>
      </View>
    </Pressable>
  );
}

export default function PayoutsScreen() {
  const [payouts, setPayouts] = useState([]);
  const [selectedPayout, setSelectedPayout] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [showFilters, setShowFilters] = useState(false);
  const [draftStatus, setDraftStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchPayouts = useCallback(
    async (isRefresh = false, overrides = {}) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const nextSearch = overrides.search ?? search;
      const nextStatus = overrides.status ?? status;
      const nextFromDate = overrides.fromDate ?? fromDate;
      const nextToDate = overrides.toDate ?? toDate;

      const params = { page: 1, limit: 50 };

      if (nextStatus !== "all") params.status = nextStatus;
      if (nextSearch.trim()) params.search = nextSearch.trim();
      if (nextFromDate.trim()) params.from_date = nextFromDate.trim();
      if (nextToDate.trim()) params.to_date = nextToDate.trim();

      try {
        const response = await payoutApi.getPayoutList(params);
        const data = extractPayouts(response);

        if (data === null) {
          setPayouts([]);
          setErrorMessage("Unexpected response from the payout API.");
        } else {
          setPayouts(data);
          setErrorMessage("");
        }
      } catch (error) {
        console.error(
          "Payout list error:",
          error?.response?.data || error?.message,
        );

        setPayouts([]);
        setErrorMessage(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load payouts. Please try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, status, fromDate, toDate],
  );

  useEffect(() => {
    fetchPayouts();
    // Initial fetch only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPayoutDetails = async (item) => {
    // Show list data immediately while fetching account details.
    setSelectedPayout(item);
    setDetailLoading(true);

    try {
      const response = await payoutApi.getPayoutDetails(item.id);
      const root = response?.data?.data ?? response?.data;

      const payout = root?.payout ?? root;
      const bank = getBankDetails(payout);

      if (!payout || Array.isArray(payout)) {
        throw new Error("Unexpected payout details response.");
      }

      setSelectedPayout((current) => ({
        ...current,
        ...payout,
        payout_reference:
          payout.payout_reference ??
          payout.payout_number ??
          current?.payout_reference,
        full_name: undefined,
        agent_name: undefined,
        delivery_agent_name: undefined,
        bank_name: bank.bank_name ?? payout.bank_name,
        account_number: bank.account_number ?? payout.account_number,
        account_holder_name:
          bank.account_holder_name ?? payout.account_holder_name,
        ifsc_code: bank.ifsc_code ?? payout.ifsc_code,
        account_type: bank.account_type ?? payout.account_type,
      }));
    } catch (error) {
      console.error(
        "Payout detail error:",
        error?.response?.data || error?.message,
      );

      Alert.alert(
        "Unable to load account details",
        error?.response?.data?.message || error?.message || "Please try again.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const filteredPayouts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payouts.filter((item) => {
      const transactionId = getTransactionId(item).toLowerCase();
      const reference = getPayoutNumber(item).toLowerCase();

      const matchesSearch =
        !query ||
        transactionId.includes(query) ||
        reference.includes(query) ||
        String(item.id ?? "").includes(query);

      const actualStatus = getStatus(item.status);

      const matchesStatus =
        status === "all" ||
        actualStatus === status ||
        (status === "completed" &&
          ["success", "paid"].includes(actualStatus)) ||
        (status === "pending" && actualStatus === "processing") ||
        (status === "failed" && actualStatus === "rejected");

      const date = String(item.created_at || item.createdAt || "").slice(0, 10);

      const matchesFrom = !fromDate || date >= fromDate;
      const matchesTo = !toDate || date <= toDate;

      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    });
  }, [payouts, search, status, fromDate, toDate]);

  const totalAmount = useMemo(
    () =>
      filteredPayouts.reduce(
        (sum, item) => sum + Number(getAmount(item) || 0),
        0,
      ),
    [filteredPayouts],
  );

  const applyFilters = () => {
    const pattern = /^\d{4}-\d{2}-\d{2}$/;

    if (fromDate && !pattern.test(fromDate)) {
      Alert.alert("Invalid date", "Use YYYY-MM-DD for the start date.");
      return;
    }

    if (toDate && !pattern.test(toDate)) {
      Alert.alert("Invalid date", "Use YYYY-MM-DD for the end date.");
      return;
    }

    if (fromDate && toDate && fromDate > toDate) {
      Alert.alert(
        "Invalid date range",
        "The start date must be before the end date.",
      );
      return;
    }

    setStatus(draftStatus);
    setShowFilters(false);

    fetchPayouts(false, { status: draftStatus });
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setDraftStatus("all");
    setFromDate("");
    setToDate("");
    setShowFilters(false);

    fetchPayouts(false, {
      search: "",
      status: "all",
      fromDate: "",
      toDate: "",
    });
  };

  const downloadReceipt = async (item) => {
    if (!item) return;

    const escapeHtml = (value) =>
      String(value ?? "—").replace(/[&<>"']/g, (char) => {
        const entities = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return entities[char];
      });

    const bank = getBankDetails(item);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 26px;
            color: #2A334A;
          }
          .brand {
            color: #046c36;
            font-weight: bold;
            letter-spacing: 1px;
          }
          h1 { font-size: 24px; }
          .amount {
            background: #f3fde9;
            border-radius: 14px;
            padding: 20px;
            margin: 22px 0;
          }
          .amount strong {
            display: block;
            font-size: 28px;
            margin-top: 8px;
            color: #046c36;
          }
          .row {
            padding: 13px 0;
            border-bottom: 1px solid #e2e2e2;
          }
          .label { color: #8e8e8e; font-size: 12px; }
          .value { margin-top: 5px; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="brand">PAYOUT RECEIPT</div>
        <h1>Payment details</h1>
        <div class="amount">
          <span>Payout amount</span>
          <strong>${escapeHtml(
            money(getAmount(item), item.currency || "INR"),
          )}</strong>
          ${escapeHtml(getStatus(item.status))}
        </div>
        <div class="row">
          <div class="label">Payout number</div>
          <div class="value">${escapeHtml(getPayoutNumber(item))}</div>
        </div>
        <div class="row">
          <div class="label">Transaction ID</div>
          <div class="value">${escapeHtml(getTransactionId(item))}</div>
        </div>
        <div class="row">
          <div class="label">Payout period</div>
          <div class="value">${escapeHtml(item.payout_period)}</div>
        </div>
        <div class="row">
          <div class="label">Account holder</div>
          <div class="value">${escapeHtml(
            bank.account_holder_name ?? item.account_holder_name,
          )}</div>
        </div>
        <div class="row">
          <div class="label">Bank name</div>
          <div class="value">${escapeHtml(
            bank.bank_name ?? item.bank_name,
          )}</div>
        </div>
        <div class="row">
          <div class="label">Account number</div>
          <div class="value">${escapeHtml(
            bank.account_number ?? item.account_number,
          )}</div>
        </div>
        <div class="row">
          <div class="label">IFSC code</div>
          <div class="value">${escapeHtml(
            bank.ifsc_code ?? item.ifsc_code,
          )}</div>
        </div>
        <div class="row">
          <div class="label">Payout date</div>
          <div class="value">${escapeHtml(
            formatDateTime(item.created_at || item.createdAt),
          )}</div>
        </div>
      </body>
      </html>
    `;

    try {
      const file = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();

      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/pdf",
          dialogTitle: "Share payout receipt",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("PDF created", "The payout receipt has been generated.");
      }
    } catch (error) {
      Alert.alert(
        "Unable to generate receipt",
        error?.message || "Please try again.",
      );
    }
  };

  const renderPayout = ({ item }) => (
    <PayoutCard item={item} onPress={() => openPayoutDetails(item)} />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <View style={styles.headerTextBlock}>
          <Text style={styles.headerTitle}>Payouts</Text>
          <Text style={styles.headerSubtitle}>
            Your payout history at a glance
          </Text>
        </View>

        <Pressable
          onPress={() => {
            setDraftStatus(status);
            setShowFilters(true);
          }}
          style={styles.headerAction}
          accessibilityLabel="Filter payouts"
        >
          <Ionicons name="options-outline" size={21} color={Colors.darkGreen} />
        </Pressable>
      </View>

      <FlatList
        data={filteredPayouts}
        keyExtractor={(item, index) =>
          `${item.id ?? item.payout_reference ?? "payout"}-${index}`
        }
        renderItem={renderPayout}
        refreshing={refreshing}
        onRefresh={() => fetchPayouts(true)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.overviewCard}>
              <View style={styles.overviewTop}>
                <View style={styles.overviewIcon}>
                  <Ionicons
                    name="wallet"
                    size={22}
                    color={Colors.textInverse}
                  />
                </View>
                <Text style={styles.overviewCaption}>Total payout amount</Text>
              </View>

              <Text style={styles.overviewAmount}>{money(totalAmount)}</Text>

              <View style={styles.overviewFooter}>
                <View style={styles.overviewFooterLine} />
                <Text style={styles.overviewFooterText}>
                  {filteredPayouts.length}{" "}
                  {filteredPayouts.length === 1 ? "payout" : "payouts"}
                </Text>
              </View>
            </View>

            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={20}
                color={Colors.textMuted}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search transaction or payout ID"
                placeholderTextColor={Colors.textMuted}
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
                onSubmitEditing={() => fetchPayouts()}
                autoCapitalize="none"
              />
              {!!search && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={19}
                    color={Colors.textMuted}
                  />
                </Pressable>
              )}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.statusFilters}
            >
              {STATUS_OPTIONS.map((option) => {
                const active = status === option.value;

                return (
                  <Pressable
                    key={option.value}
                    onPress={() => {
                      setStatus(option.value);
                      fetchPayouts(false, { status: option.value });
                    }}
                    style={[
                      styles.statusFilter,
                      active && styles.statusFilterActive,
                    ]}
                  >
                    {active && (
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={Colors.textInverse}
                      />
                    )}
                    <Text
                      style={[
                        styles.statusFilterText,
                        active && styles.statusFilterTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>Recent payouts</Text>
                <Text style={styles.historySubtitle}>
                  Tap a payout to view account details
                </Text>
              </View>

              <Pressable
                onPress={() => fetchPayouts(true)}
                style={styles.refreshButton}
                accessibilityLabel="Refresh payouts"
              >
                <Ionicons
                  name="refresh-outline"
                  size={19}
                  color={Colors.darkGreen}
                />
              </Pressable>
            </View>

            {loading && (
              <View style={styles.loadingState}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Loading payouts...</Text>
              </View>
            )}

            {!!errorMessage && !loading && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color={Colors.danger}
                />
                <Text style={styles.errorText}>{errorMessage}</Text>
                <Pressable onPress={() => fetchPayouts()}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading && !errorMessage ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="receipt-outline"
                  size={29}
                  color={Colors.darkGreen}
                />
              </View>
              <Text style={styles.emptyTitle}>No payouts found</Text>
              <Text style={styles.emptySubtitle}>
                Try another search or status filter.
              </Text>
              <Pressable onPress={clearFilters} style={styles.emptyAction}>
                <Text style={styles.emptyActionText}>Clear filters</Text>
              </Pressable>
            </View>
          ) : null
        }
        ListFooterComponent={<View style={{ height: 28 }} />}
      />

      {/* FILTER MODAL */}
      <Modal
        visible={showFilters}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowFilters(false)}
          />

          <View style={styles.filterSheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Filters</Text>
                <Text style={styles.modalSubtitle}>
                  Narrow down your payout history
                </Text>
              </View>

              <Pressable
                onPress={() => setShowFilters(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={21} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Payout status</Text>
            <View style={styles.modalStatusOptions}>
              {STATUS_OPTIONS.map((option) => {
                const active = draftStatus === option.value;

                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setDraftStatus(option.value)}
                    style={[
                      styles.modalStatusOption,
                      active && styles.modalStatusOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalStatusText,
                        active && styles.modalStatusTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.inputLabel}>From date</Text>
            <View style={styles.dateInputContainer}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={Colors.textMuted}
              />
              <TextInput
                style={styles.dateInput}
                value={fromDate}
                onChangeText={setFromDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.inputLabel}>To date</Text>
            <View style={styles.dateInputContainer}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={Colors.textMuted}
              />
              <TextInput
                style={styles.dateInput}
                value={toDate}
                onChangeText={setToDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.filterActions}>
              <Pressable onPress={clearFilters} style={styles.resetButton}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </Pressable>

              <Pressable onPress={applyFilters} style={styles.applyButton}>
                <Text style={styles.applyButtonText}>Apply filters</Text>
                <Ionicons
                  name="arrow-forward"
                  size={17}
                  color={Colors.textInverse}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* PAYOUT DETAILS */}
      <Modal
        visible={!!selectedPayout}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPayout(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSelectedPayout(null)}
          />

          <View style={styles.detailsSheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.detailsHeader}>
              <View>
                <Text style={styles.detailsTitle}>Payout details</Text>
                <Text style={styles.modalSubtitle}>
                  Payment and bank information
                </Text>
              </View>

              <Pressable
                onPress={() => setSelectedPayout(null)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={21} color={Colors.textPrimary} />
              </Pressable>
            </View>

            {selectedPayout && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.detailsContent}
              >
                <View style={styles.detailsHero}>
                  <View style={styles.detailsHeroTop}>
                    <View style={styles.detailsHeroIcon}>
                      <Ionicons
                        name="wallet"
                        size={23}
                        color={Colors.darkGreen}
                      />
                    </View>
                    <StatusBadge status={selectedPayout.status} />
                  </View>

                  <Text style={styles.detailsHeroLabel}>
                    Total payout amount
                  </Text>

                  <Text style={styles.detailsHeroAmount}>
                    {money(
                      getAmount(selectedPayout),
                      selectedPayout.currency || "INR",
                    )}
                  </Text>

                  <View style={styles.heroDivider} />

                  <View style={styles.payoutNumberRow}>
                    <Text style={styles.detailsHeroLabel}>Payout number</Text>
                    <Text selectable style={styles.payoutNumberValue}>
                      {getPayoutNumber(selectedPayout)}
                    </Text>
                  </View>

                  <View style={styles.payoutNumberRow}>
                    <Text style={styles.detailsHeroLabel}>Payout period</Text>
                    <Text style={styles.payoutNumberValue}>
                      {selectedPayout.payout_period || "—"}
                    </Text>
                  </View>
                </View>

                <SectionHeading
                  title="Bank account details"
                  icon="business-outline"
                />

                <View style={styles.accountCard}>
                  <View style={styles.bankHeader}>
                    <View style={styles.bankIcon}>
                      <Ionicons
                        name="business"
                        size={22}
                        color={Colors.darkGreen}
                      />
                    </View>
                    <View style={styles.bankHeaderText}>
                      <Text style={styles.bankName}>
                        {getBankDetails(selectedPayout).bank_name ||
                          selectedPayout.bank_name ||
                          "Bank account"}
                      </Text>
                      <Text style={styles.bankSubtitle}>
                        Registered payout account
                      </Text>
                    </View>
                  </View>

                  <View style={styles.accountDivider} />

                  <DetailRow
                    label="Account holder"
                    value={
                      getBankDetails(selectedPayout).account_holder_name ||
                      selectedPayout.account_holder_name
                    }
                  />

                  <DetailRow
                    label="Account number"
                    value={
                      getBankDetails(selectedPayout).account_number ||
                      selectedPayout.account_number
                    }
                  />

                  <DetailRow
                    label="IFSC code"
                    value={
                      getBankDetails(selectedPayout).ifsc_code ||
                      selectedPayout.ifsc_code
                    }
                  />

                  <DetailRow
                    label="Account type"
                    value={
                      getBankDetails(selectedPayout).account_type ||
                      selectedPayout.account_type
                    }
                    last
                  />
                </View>

                <SectionHeading
                  title="Transaction information"
                  icon="receipt-outline"
                />

                <View style={styles.transactionCard}>
                  <Text style={styles.transactionLabel}>Transaction ID</Text>
                  <Text selectable style={styles.transactionValue}>
                    {getTransactionId(selectedPayout)}
                  </Text>

                  <View style={styles.accountDivider} />

                  <Text style={styles.transactionLabel}>
                    Payout date & time
                  </Text>
                  <Text style={styles.transactionDate}>
                    {formatDateTime(
                      selectedPayout.created_at || selectedPayout.createdAt,
                    )}
                  </Text>
                </View>

                {detailLoading && (
                  <View style={styles.detailLoading}>
                    <ActivityIndicator color={Colors.primary} />
                    <Text style={styles.loadingText}>
                      Updating account details...
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => downloadReceipt(selectedPayout)}
                  style={({ pressed }) => [
                    styles.pdfButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Ionicons
                    name="download-outline"
                    size={20}
                    color={Colors.textInverse}
                  />
                  <Text style={styles.pdfButtonText}>Download receipt</Text>
                </Pressable>

                <Pressable
                  onPress={() => setSelectedPayout(null)}
                  style={styles.closeDetailsButton}
                >
                  <Text style={styles.closeDetailsText}>Close details</Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: Colors.background,
  },
  headerTextBlock: {
    flex: 1,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.h1,
    lineHeight: LineHeight.h1,
    fontFamily: fontStyle.bold,
    letterSpacing: LetterSpacing.tight,
  },
  headerSubtitle: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    lineHeight: LineHeight.small,
    fontFamily: fontStyle.regular,
  },
  headerAction: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.green50,
    borderWidth: 1,
    borderColor: Colors.green100,
  },

  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    flexGrow: 1,
  },

  overviewCard: {
    backgroundColor: Colors.darkGreen,
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 19,
    marginBottom: 17,
    overflow: "hidden",
  },
  overviewTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  overviewIcon: {
    width: 41,
    height: 41,
    borderRadius: 14,
    backgroundColor: Colors.lightTransparentGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  overviewCaption: {
    color: Colors.textInverse,
    opacity: 0.86,
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
  },
  overviewAmount: {
    color: Colors.textInverse,
    fontSize: Typography.h1 + 5,
    lineHeight: LineHeight.h1 + 7,
    fontFamily: fontStyle.bold,
    marginTop: 15,
    letterSpacing: LetterSpacing.tight,
  },
  overviewFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 15,
  },
  overviewFooterLine: {
    width: 20,
    height: 2,
    borderRadius: 2,
    backgroundColor: Colors.green300,
  },
  overviewFooterText: {
    color: Colors.textInverse,
    opacity: 0.83,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.medium,
  },

  searchContainer: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.background,
    borderRadius: 14,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontFamily: fontStyle.regular,
    fontSize: Typography.tiny,
    paddingVertical: 10,
  },

  statusFilters: {
    gap: 8,
    paddingTop: 14,
    paddingBottom: 20,
  },
  statusFilter: {
    minHeight: 35,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.background,
  },
  statusFilterActive: {
    backgroundColor: Colors.darkGreen,
    borderColor: Colors.darkGreen,
  },
  statusFilterText: {
    color: Colors.textSecondary,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.medium,
  },
  statusFilterTextActive: {
    color: Colors.textInverse,
    fontFamily: fontStyle.semiBold,
  },

  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  historyTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.h3,
    lineHeight: LineHeight.h3,
    fontFamily: fontStyle.semiBold,
    letterSpacing: LetterSpacing.tight,
  },
  historySubtitle: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: Typography.tiny - 1,
    fontFamily: fontStyle.regular,
  },
  refreshButton: {
    height: 37,
    width: 37,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.green100,
    backgroundColor: Colors.green50,
    alignItems: "center",
    justifyContent: "center",
  },

  payoutCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 18,
    padding: 14,
    marginBottom: 11,
    shadowColor: Colors.darkGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 9,
    elevation: 1,
  },
  payoutCardPressed: {
    backgroundColor: Colors.green50,
    borderColor: Colors.green200,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  amountIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.green50,
    borderWidth: 1,
    borderColor: Colors.green100,
  },
  amountBlock: {
    flex: 1,
  },
  amountLabel: {
    color: Colors.textMuted,
    fontSize: Typography.tiny - 1,
    fontFamily: fontStyle.regular,
  },
  amountValue: {
    marginTop: 4,
    color: Colors.textPrimary,
    fontSize: Typography.h3,
    lineHeight: LineHeight.h3,
    fontFamily: fontStyle.bold,
    letterSpacing: LetterSpacing.tight,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.tiny - 2,
    fontFamily: fontStyle.semiBold,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 13,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  metaBlock: {
    flex: 1,
    minWidth: 0,
  },
  metaLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5,
  },
  metaLabel: {
    color: Colors.textMuted,
    fontSize: Typography.tiny - 2,
    fontFamily: fontStyle.regular,
  },
  metaValue: {
    color: Colors.textSecondary,
    fontSize: Typography.tiny - 1,
    fontFamily: fontStyle.medium,
  },
  transactionId: {
    color: Colors.textPrimary,
    fontSize: Typography.tiny - 2,
    fontFamily: fontStyle.medium,
  },
  openIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: Colors.green50,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingState: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    paddingVertical: 25,
  },
  loadingText: {
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#FFF0F0",
    padding: 12,
    borderRadius: 13,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    color: Colors.danger,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  retryText: {
    color: Colors.darkGreen,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
  },

  emptyState: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyIcon: {
    height: 55,
    width: 55,
    borderRadius: 18,
    backgroundColor: Colors.green50,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 13,
    color: Colors.textPrimary,
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
  },
  emptySubtitle: {
    marginTop: 6,
    color: Colors.textMuted,
    textAlign: "center",
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  emptyAction: {
    marginTop: 15,
    borderRadius: 11,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.green50,
  },
  emptyActionText: {
    color: Colors.darkGreen,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
  },

  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: Colors.overlay,
  },
  filterSheet: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  sheetHandle: {
    height: 4,
    width: 38,
    borderRadius: 5,
    backgroundColor: Colors.gray300,
    alignSelf: "center",
    marginBottom: 18,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.h2,
    lineHeight: LineHeight.h2,
    fontFamily: fontStyle.semiBold,
  },
  modalSubtitle: {
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
    marginTop: 3,
  },
  modalClose: {
    height: 38,
    width: 38,
    borderRadius: 12,
    backgroundColor: Colors.gray50,
    alignItems: "center",
    justifyContent: "center",
  },
  inputLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    marginBottom: 9,
    marginTop: 9,
  },
  modalStatusOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modalStatusOption: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  modalStatusOptionActive: {
    backgroundColor: Colors.green50,
    borderColor: Colors.primary,
  },
  modalStatusText: {
    color: Colors.textSecondary,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.medium,
  },
  modalStatusTextActive: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
  dateInputContainer: {
    minHeight: 47,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.gray50,
  },
  dateInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontFamily: fontStyle.regular,
    fontSize: Typography.small,
    paddingVertical: 10,
  },
  filterActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },
  resetButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: Colors.green50,
    paddingVertical: 14,
  },
  resetButtonText: {
    color: Colors.darkGreen,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
  applyButton: {
    flex: 1.5,
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: Colors.darkGreen,
    paddingVertical: 14,
  },
  applyButtonText: {
    color: Colors.textInverse,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  detailsSheet: {
    height: "91%",
    paddingHorizontal: 18,
    paddingTop: 10,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  detailsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  detailsTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.h2,
    lineHeight: LineHeight.h2,
    fontFamily: fontStyle.semiBold,
  },
  detailsContent: {
    paddingBottom: 28,
  },
  detailsHero: {
    padding: 18,
    borderRadius: 19,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 22,
  },
  detailsHeroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  detailsHeroIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: Colors.green50,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsHeroLabel: {
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  detailsHeroAmount: {
    marginTop: 6,
    marginBottom: 17,
    color: Colors.darkGreen,
    fontSize: Typography.h1 + 5,
    lineHeight: LineHeight.h1 + 6,
    fontFamily: fontStyle.bold,
    letterSpacing: LetterSpacing.tight,
  },
  heroDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginBottom: 14,
  },
  payoutNumberRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 7,
  },
  payoutNumberValue: {
    flex: 1,
    textAlign: "right",
    color: Colors.textPrimary,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 11,
  },
  sectionHeadingIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.green50,
  },
  sectionHeadingText: {
    color: Colors.textPrimary,
    fontSize: Typography.h3 - 1,
    lineHeight: LineHeight.h3,
    fontFamily: fontStyle.semiBold,
  },
  accountCard: {
    backgroundColor: Colors.background,
    borderRadius: 17,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 3,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 22,
  },
  bankHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 14,
  },
  bankIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: Colors.green50,
    alignItems: "center",
    justifyContent: "center",
  },
  bankHeaderText: {
    flex: 1,
  },
  bankName: {
    color: Colors.textPrimary,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
  bankSubtitle: {
    marginTop: 3,
    color: Colors.textMuted,
    fontSize: Typography.tiny - 1,
    fontFamily: fontStyle.regular,
  },
  accountDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 5,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  detailLabel: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  detailValue: {
    flex: 1.3,
    textAlign: "right",
    color: Colors.textPrimary,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.medium,
  },

  transactionCard: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 19,
  },
  transactionLabel: {
    color: Colors.textMuted,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
  },
  transactionValue: {
    marginTop: 7,
    color: Colors.textPrimary,
    fontSize: Typography.small,
    lineHeight: LineHeight.small,
    fontFamily: fontStyle.semiBold,
  },
  transactionDate: {
    marginTop: 7,
    color: Colors.textPrimary,
    fontSize: Typography.small,
    lineHeight: LineHeight.small,
    fontFamily: fontStyle.medium,
  },
  detailLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingVertical: 14,
  },
  pdfButton: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: Colors.darkGreen,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  pdfButtonText: {
    color: Colors.textInverse,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  closeDetailsButton: {
    alignItems: "center",
    paddingVertical: 15,
  },
  closeDetailsText: {
    color: Colors.darkGreen,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
});
