// src/components/common/skeleton/SkeletonGrid.jsx

import React from "react";
import { View, Dimensions } from "react-native";

import SkeletonCard from "./SkeletonCard";

const SCREEN_WIDTH = Dimensions.get("window").width;

const SkeletonGrid = ({
  count = 4,
  columns = 2,
  spacing = 12,
  cardProps = {},
}) => {
  const totalSpacing = spacing * (columns + 1);

  const itemWidth = (SCREEN_WIDTH - totalSpacing) / columns;

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard
          key={index}
          {...cardProps}
          style={{
            width: itemWidth,
          }}
        />
      ))}
    </View>
  );
};

export default SkeletonGrid;
