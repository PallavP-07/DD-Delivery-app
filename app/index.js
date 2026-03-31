import { View } from "react-native";
import Image360Viewer from "../src/components/ui/3D-image-player";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Image360Viewer />
    </View>
  );
}
