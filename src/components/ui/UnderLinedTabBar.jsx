import { Colors, fontStyle, Typography } from "../../theme";
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  LayoutChangeEvent,
  ScrollView,
} from "react-native";

export const UnderLinedTabBar = ({ tabs, activeKey, onTabChange }) => {
  const indicatorX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);

  const tabLayouts = useRef([]);
  const [layoutsReady, setLayoutsReady] = useState(false);

  const activeIndex = tabs.findIndex((t) => t.key === activeKey);

  /* 🔹 Measure tabs */
  const onTabLayout = (index, e) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayouts.current[index] = { x, width };

    // Check if all tabs are measured
    if (tabLayouts.current.filter(Boolean).length === tabs.length) {
      setLayoutsReady(true);
    }
  };

  /* 🔹 Animate underline & auto-scroll */
  useEffect(() => {
    if (!layoutsReady || activeIndex < 0) return;

    const layout = tabLayouts.current[activeIndex];
    if (!layout) return;

    Animated.timing(indicatorX, {
      toValue: layout.x + 20,
      duration: 220,
      useNativeDriver: true,
    }).start();

    scrollRef.current?.scrollTo({
      x: Math.max(layout.x - 40, 0),
      animated: true,
    });
  }, [activeIndex, layoutsReady]);

  const indicatorWidth =
    layoutsReady && activeIndex >= 0
      ? Math.max(tabLayouts.current[activeIndex]?.width - 40, 20)
      : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.tabsRow}>
          {tabs.map((tab, index) => {
            const isActive = tab.key === activeKey;

            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => onTabChange(tab.key)}
                onLayout={(e) => onTabLayout(index, e)}
                style={styles.tab}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.tabText, isActive && styles.activeTabText]}
                >
                  {tab.title}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* 🔹 Underline indicator */}
          {layoutsReady && (
            <Animated.View
              style={[
                styles.indicator,
                {
                  width: indicatorWidth,
                  transform: [{ translateX: indicatorX }],
                },
              ]}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginVertical: 4,
  },
  scrollContent: {
    paddingHorizontal: 12,
  },
  tabsRow: {
    flexDirection: "row",
    position: "relative",
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  tabText: {
    color: Colors.textLight,
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
  },
  activeTabText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
  indicator: {
    position: "absolute",
    bottom: 8,
    left: 0,
    height: 2.5,
    backgroundColor: Colors.darkGreen,
    borderRadius: 2,
  },
});
