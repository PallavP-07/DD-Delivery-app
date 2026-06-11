import React from "react";
import { View } from "react-native";
import { Colors } from "../../theme";

const Divider = () => {
  return (
    <View
      style={{
        width: "100%",
        height: 1,
        backgroundColor: Colors.gray300,
        marginVertical: 16,
      }}
    />
  );
};

export default Divider;
