import { Colors, fontStyle, Radius, Spacing, Typography } from "../../theme";
import { BlurView } from "expo-blur";
import {
  StyleSheet,
  Text,
  View,
  Image,
  ImageSourcePropType,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function ToastUI({ text1, text2, type = "info", props }) {
  const imageSource = props?.imageSource;
  const config = {
    success: {
      color: "#22C55E",
      icon: "checkmark-circle",
    },
    error: {
      color: "#EF4444",
      icon: "close-circle",
    },
    info: {
      color: "#3B82F6",
      icon: "information-circle",
    },
  };

  const { color, icon } = config[type];

  return (
    <View style={styles.wrapper}>
      <BlurView intensity={60} tint="light" style={styles.container}>
        <View style={styles.content}>
          {/* 👇 Image if provided, otherwise Icon */}
          {imageSource ? (
            <Image source={imageSource} style={styles.image} />
          ) : (
            <Ionicons name={icon} size={28} color={color} />
          )}

          <View style={styles.textWrapper}>
            {text1 && <Text style={[styles.title, { color }]}>{text1}</Text>}
            {text2 && <Text style={styles.message}>{text2}</Text>}
          </View>
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    paddingHorizontal: 20,
  },

  container: {
    borderRadius: Radius.round,
    overflow: "hidden",
    backgroundColor: Colors.lightBackground,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },

  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: Spacing.sm,
  },

  image: {
    width: 40,
    height: 40,
    borderRadius: Radius.round, // makes it circular
    resizeMode: "cover",
  },

  textWrapper: {
    flex: 1,
  },

  title: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  message: {
    fontSize: Typography.tiny,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },
});

{
  /* <TouchableOpacity onPress={()=>{
Toast.show({
      type: "info",
      text1: "John Doe",
      text2: "Sent you a message",
      props: {
        imageSource: { uri: "https://i.pravatar.cc/100" },
      },
    });
}}>
  <Text>click</Text>
</TouchableOpacity> */
}
