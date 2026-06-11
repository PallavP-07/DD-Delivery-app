// src/components/common/skeleton/SkeletonText.jsx

import React from "react";
import { View } from "react-native";
import Skeleton from "./Skeleton";

const SkeletonText = ({ lines = 3, lineHeight = 12, spacing = 10 }) => {
  return (
    <View>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height={lineHeight}
          width={`${100 - i * 15}%`}
          style={{
            marginBottom: i === lines - 1 ? 0 : spacing,
          }}
        />
      ))}
    </View>
  );
};

export default SkeletonText;
