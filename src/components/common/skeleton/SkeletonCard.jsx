// src/components/common/skeleton/SkeletonCard.jsx

import React from "react";
import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import SkeletonText from "./SkeletonText";
import SkeletonButton from "./SkeletonButton";

const SkeletonCard = ({
  showImage = false,
  imageHeight = 140,
  lines = 3,
  showButton = true,
  style,
}) => {
  return (
    <View style={[styles.card, style]}>
      {showImage && <Skeleton height={imageHeight} borderRadius={12} />}

      <Skeleton width="60%" height={18} style={{ marginTop: 14 }} />

      <Skeleton width="35%" height={12} style={{ marginTop: 10 }} />

      <SkeletonText lines={lines} lineHeight={10} spacing={10} />

      {showButton && <SkeletonButton style={{ marginTop: 16 }} />}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
});

export default SkeletonCard;
