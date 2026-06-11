import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Colors, fontStyle, Typography } from "../../theme";

const InsuranceBanner = ({ onClose }) => {
  const router = useRouter();

  return (
    <LinearGradient
      colors={["#ecfded", "#e7ffe8"]} // 💚 matches your app theme
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      {/* CLOSE BUTTON */}
      {onClose && (
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      )}

      <View style={styles.row}>
        {/* IMAGE */}
        <Image
          source={require("../../../assets/png/insurance.png")}
          style={styles.image}
        />

        {/* TEXT */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Complete Your Insurance</Text>

          <Text style={styles.subtitle}>
            Stay protected while delivering. Fill your details now.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/(profile)/health-insurance")}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Fill Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

export default InsuranceBanner;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 18,
    padding: 14,

    // ✨ soft shadow (important!)
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  row: {
    flexDirection: "row",
  },

  image: {
    width: 85,
    height: 85,
    resizeMode: "contain",
    marginRight: 12,
  },

  textContainer: {
    flex: 1,
  },

  title: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
  },

  subtitle: {
    fontSize: 12,
    fontFamily: fontStyle.regular,
    color: Colors.darkGreen,
    marginTop: 2,
  },

  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-end",
    elevation: 2,
  },

  buttonText: {
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
    color: Colors.textLight,
  },

  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.textLight,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    elevation: 2,
  },

  closeText: {
    fontSize: 14,
    color: Colors.primary,
  },
});
