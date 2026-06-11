export const roleRoutes = {
  normal: {
    profile: "/(tabs)/profile",
    orders: "/(tabs)/orders",
  },

  tiffin: {
    profile: "/(tabs-tiffin)/profile",
    orders: "/(tabs-tiffin)/orders",
  },
};

export const getRoleRoutes = (deliveryType) => {
  return deliveryType === "tiffin" ? roleRoutes.tiffin : roleRoutes.normal;
};
