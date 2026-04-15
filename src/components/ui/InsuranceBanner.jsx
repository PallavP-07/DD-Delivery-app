import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Colors, fontStyle, Typography } from "../../theme";

const InsuranceBanner = ({ onClose }) => {
  const router = useRouter();

  return (
    <LinearGradient
      colors={["#E8F5E9", "#C8E6C9"]} // 💚 matches your app theme
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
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
    marginHorizontal: 16,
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
    alignItems: "center",
  },

  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginRight: 12,
  },

  textContainer: {
    flex: 1,
  },

  title: {
    fontSize: 14,
    fontFamily: fontStyle.semiBold,
    color: "#1B5E20",
  },

  subtitle: {
    fontSize: 12,
    fontFamily: fontStyle.regular,
    color: "#2E7D32",
    marginTop: 2,
  },

  button: {
    marginTop: 8,
    backgroundColor: "#43A047",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-end",
  },

  buttonText: {
    fontSize: 12,
    fontFamily: fontStyle.semiBold,
    color: "#fff",
  },

  closeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(35, 35, 35, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },

  closeText: {
    fontSize: 14,
    color: Colors.darkGreen,
  },
});
