import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { FeedbackModal } from "../../src/components/Orders/DeliveryFeedback";
import { useState } from "react";

export default function Gigs() {
  const [showFeedback, setShowFeedback] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gigs Screen</Text>

      {/* 🔥 Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => setShowFeedback(true)}
      >
        <Text style={styles.buttonText}>Give Feedback</Text>
      </TouchableOpacity>

      {/* 🔥 Modal */}
      <FeedbackModal
        visible={showFeedback}
        onClose={() => setShowFeedback(false)}
        defaultContact="rider@example.com"
        onSubmit={(data) => {
          console.log("API payload:", data);
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 18,
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
