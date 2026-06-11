// src/components/common/skeleton/SkeletonAvatar.jsx

import React from "react";
import Skeleton from "./Skeleton";

const SkeletonAvatar = ({ size = 60, style }) => {
  return <Skeleton width={size} height={size} circle style={style} />;
};

export default SkeletonAvatar;
