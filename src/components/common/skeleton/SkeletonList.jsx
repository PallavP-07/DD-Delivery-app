// src/components/common/skeleton/SkeletonList.jsx

import React from "react";
import { View } from "react-native";

import SkeletonCard from "./SkeletonCard";

const SkeletonList = ({ count = 5, cardProps = {} }) => {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} {...cardProps} />
      ))}
    </View>
  );
};

export default SkeletonList;
