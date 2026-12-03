import React, { useEffect, useRef, useState, useMemo } from "react";
import { View, StyleSheet, Image } from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import BottomSheet from "@gorhom/bottom-sheet";
import { MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { Colors } from "../../theme";
import { fs } from "../../utils/scale";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

export default function LiveTrackingMap({
  currentLocation,
  restaurantLocation,
  riderImage,
  bottomComponent,
}) {
  const bottomSheetRef = useRef(null);

  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [eta, setEta] = useState("");
  const [distance, setDistance] = useState("");
  const [rotation, setRotation] = useState(0);

  const prevLocation = useRef(null);

  const animatedPosition = useRef(
    new AnimatedRegion({
      latitude: currentLocation?.latitude || 0,
      longitude: currentLocation?.longitude || 0,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }),
  ).current;

  // 📏 distance
  const getDistance = (a, b) => {
    const dx = a.latitude - b.latitude;
    const dy = a.longitude - b.longitude;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const isReached =
    currentLocation && restaurantLocation
      ? getDistance(currentLocation, restaurantLocation) < 0.01
      : false;

  // 🔄 rotation
  const getRotation = (prev, next) => {
    if (!prev || !next) return 0;
    const dx = next.longitude - prev.longitude;
    const dy = next.latitude - prev.latitude;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  };

  // 🚀 animate rider
  useEffect(() => {
    if (!currentLocation) return;

    if (prevLocation.current) {
      setRotation(getRotation(prevLocation.current, currentLocation));
    }

    prevLocation.current = currentLocation;

    animatedPosition
      .timing({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        duration: 800,
        useNativeDriver: false,
      })
      .start();

    markerRef.current?.animateMarkerToCoordinate(currentLocation, 800);

    mapRef.current?.animateCamera({
      center: currentLocation,
      zoom: isReached ? 18 : 16,
    });
  }, [currentLocation]);

  // 🛣 fetch route
  useEffect(() => {
    if (!currentLocation || !restaurantLocation) return;

    const fetchRoute = async () => {
      try {
        const res = await axios.get(
          "https://maps.googleapis.com/maps/api/directions/json",
          {
            params: {
              origin: `${currentLocation.latitude},${currentLocation.longitude}`,
              destination: `${restaurantLocation.latitude},${restaurantLocation.longitude}`,
              key: GOOGLE_API_KEY,
            },
          },
        );

        const route = res.data.routes[0];
        if (!route) return;

        const points = decodePolyline(route.overview_polyline.points);

        setRouteCoords(points);
        setEta(route.legs[0].duration.text);
        setDistance(route.legs[0].distance.text);

        mapRef.current?.fitToCoordinates(points, {
          edgePadding: {
            top: 120,
            right: 60,
            bottom: 350, // 🔥 IMPORTANT (sheet space)
            left: 60,
          },
          animated: true,
        });
      } catch (e) {
        console.log("Route error:", e);
      }
    };

    fetchRoute();
  }, [currentLocation, restaurantLocation]);

  // 🔓 decode polyline
  const decodePolyline = (t) => {
    let points = [];
    let index = 0,
      lat = 0,
      lng = 0;

    while (index < t.length) {
      let b,
        shift = 0,
        result = 0;

      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      lat += result & 1 ? ~(result >> 1) : result >> 1;

      shift = 0;
      result = 0;

      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      lng += result & 1 ? ~(result >> 1) : result >> 1;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return points;
  };

  const snapPoints = useMemo(() => ["40%", "50%", "90%"], []);
  return (
    <View style={styles.container}>
      {/* 🟢 MAP CARD */}
      <View style={styles.mapCard}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          initialRegion={{
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker identifier="destination" coordinate={restaurantLocation}>
            <MaterialIcons
              name={isReached ? "location-pin" : "restaurant"}
              size={isReached ? 36 : 28}
              color={isReached ? "#00C853" : "#2E7D32"}
            />
          </Marker>

          {/* 🚴 Rider */}
          <Marker.Animated
            ref={markerRef}
            coordinate={animatedPosition}
            anchor={{ x: 0.5, y: 0.5 }}
            flat
          >
            <View style={styles.riderWrapper}>
              <Image
                source={riderImage}
                style={[
                  styles.riderImage,
                  { transform: [{ rotate: `${rotation}deg` }] },
                ]}
              />
            </View>
          </Marker.Animated>

          {/* route */}
          {routeCoords.length > 0 && (
            <>
              <Polyline
                coordinates={routeCoords}
                strokeWidth={6}
                strokeColor="#3ec92f"
              />
            </>
          )}
        </MapView>
      </View>

      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.bg}
      >
        {bottomComponent}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  mapCard: {
    flex: 1,
    margin: 12,
    borderRadius: 20,
    overflow: "hidden",
  },
  map: {
    flex: 1,
  },

  riderWrapper: {
    width: 80,
    height: 80,
  },

  riderImage: {
    objectFit: "contain",
    width: 40,
    height: 40,
  },

  row: {
    flexDirection: "row",
    marginTop: 6,
  },

  bg: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#fff",
    borderColor: Colors.green300,
    borderWidth: 1.5,
  },

  handle: {
    backgroundColor: Colors.darkGreen,
    width: 50,
    marginTop: 5,
  },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },

  title: {
    fontSize: fs(16),
    fontWeight: "600",
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  // 🔥 CARD UI
  card: {
    backgroundColor: "#f9f9f9",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  orderId: {
    fontWeight: "600",
    fontSize: fs(14),
  },

  time: {
    fontSize: fs(12),
    color: "#666",
  },

  customer: {
    marginTop: 4,
    fontSize: fs(15),
    fontWeight: "500",
  },

  items: {
    marginTop: 4,
    fontSize: fs(13),
    color: "#555",
  },

  price: {
    marginTop: 6,
    fontSize: fs(16),
    fontWeight: "bold",
  },

  status: {
    marginTop: 6,
    fontSize: fs(12),
    fontWeight: "600",
  },

  pending: {
    color: "#ff9800",
  },
});
