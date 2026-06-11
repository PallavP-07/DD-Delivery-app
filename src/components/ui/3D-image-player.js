import { useEffect, useRef, useState } from "react";
import { Dimensions, Image, StyleSheet, View } from "react-native";
import { PanGestureHandler } from "react-native-gesture-handler";

const { width } = Dimensions.get("window");

const images = [
  require("../../../assets/cloth-kits/img-1.png"),
  require("../../../assets/cloth-kits/img-2.png"),
  require("../../../assets/cloth-kits/img-3.png"),
  require("../../../assets/cloth-kits/img-4.png"),
  require("../../../assets/cloth-kits/img-5.png"),
  require("../../../assets/cloth-kits/img-6.png"),
  require("../../../assets/cloth-kits/img-7.png"),
  require("../../../assets/cloth-kits/img-8.png"),
  require("../../../assets/cloth-kits/img-9.png"),
];

export default function Image360Viewer() {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const lastX = useRef(0);
  const frameAccumulator = useRef(0);

  // 🔥 Preload images
  useEffect(() => {
    const preload = async () => {
      const promises = images.map((img) =>
        Image.prefetch(Image.resolveAssetSource(img).uri),
      );
      await Promise.all(promises);
      setLoaded(true);
    };

    preload();
  }, []);

  const updateFrame = (direction) => {
    setIndex((prev) => {
      if (direction === "right") {
        return (prev + 1) % images.length;
      } else {
        return (prev - 1 + images.length) % images.length;
      }
    });
  };

  const handleGesture = (event) => {
    const { translationX } = event.nativeEvent;

    const diff = translationX - lastX.current;
    lastX.current = translationX;

    // 🔥 control sensitivity (lower = faster spin)
    frameAccumulator.current += diff;

    if (Math.abs(frameAccumulator.current) > 15) {
      if (frameAccumulator.current > 0) {
        updateFrame("left");
      } else {
        updateFrame("right");
      }
      frameAccumulator.current = 0;
    }
  };

  const handleEnd = () => {
    lastX.current = 0;
    frameAccumulator.current = 0;
  };

  if (!loaded) return null;

  return (
    <>
      <View style={styles.wrapper}>
        <PanGestureHandler onGestureEvent={handleGesture} onEnded={handleEnd}>
          <View style={styles.card}>
            <Image
              source={images[index]}
              style={styles.image}
              resizeMode="contain"
            />
          </View>
        </PanGestureHandler>
      </View>
    </>
  );
}

const CARD_WIDTH = width * 0.75;
const CARD_HEIGHT = width * 0.75;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: "#f6fff1",
    borderRadius: 16,

    // shadow
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,

    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "85%",
    height: "85%",
  },
});
