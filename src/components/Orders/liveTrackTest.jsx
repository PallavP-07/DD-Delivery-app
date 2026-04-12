import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Linking,
  TouchableOpacity,
} from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import axios from "axios";
import bikeIcon from "../../../assets/png/new.png";
import destiIcon from "../../../assets/png/location-pin.png";
import { Colors, fontStyle, Typography } from "../../theme";
import centerIcon from "../../../assets/png/center.png";
import mapIcon from "../../../assets/png/map.png";
const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
/* ================= UTILS ================= */
const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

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

/* ================= MAIN COMPONENT ================= */

const LiveTrackingMap = ({ driverLocation, destination, bottomSheetIndex }) => {
  const mapRef = useRef(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");

  const lastDriverLocation = useRef(driverLocation);
  const lastRouteFetchTime = useRef(0);

  /* ================= ANIMATED DRIVER ================= */
  const animatedRegion = useRef(
    new AnimatedRegion({
      latitude: driverLocation.latitude,
      longitude: driverLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }),
  ).current;

  /* ================= DRIVER MOVEMENT ================= */
  useEffect(() => {
    const prev = lastDriverLocation.current;

    const movedDistance = calculateDistanceMeters(
      prev.latitude,
      prev.longitude,
      driverLocation.latitude,
      driverLocation.longitude,
    );

    // 🔋 Ignore small movement (<10m)
    if (movedDistance < 10) return;

    lastDriverLocation.current = driverLocation;

    animatedRegion
      .timing({
        latitude: driverLocation.latitude,
        longitude: driverLocation.longitude,
        duration: 1000,
        useNativeDriver: false,
      })
      .start();

    maybeFetchRoute(movedDistance);
  }, [driverLocation]);

  /* ================= ROUTE LOGIC ================= */
  const maybeFetchRoute = async (movedDistance) => {
    const now = Date.now();

    // 🔋 Throttle API calls
    if (now - lastRouteFetchTime.current < 25000 && movedDistance < 50) return;

    lastRouteFetchTime.current = now;

    try {
      const res = await axios.get(
        "https://maps.googleapis.com/maps/api/directions/json",
        {
          params: {
            origin: `${driverLocation.latitude},${driverLocation.longitude}`,
            destination: `${destination.latitude},${destination.longitude}`,
            key: GOOGLE_API_KEY,
          },
        },
      );
      console.log(res.data);
      const route = res.data.routes[0];
      const points = route.overview_polyline.points;

      setRouteCoords(decodePolyline(points));

      const leg = route.legs[0];
      setDistance(leg.distance.text);
      setDuration(leg.duration.text);

      // 📍 Fit map nicely
      mapRef.current?.fitToCoordinates([driverLocation, destination], {
        edgePadding: {
          top: 80,
          right: 80,
          bottom: 200,
          left: 80,
        },
        animated: true,
      });
    } catch (err) {
      console.log("Route error:", err);
    }
  };
  useEffect(() => {
    maybeFetchRoute(100);
  }, []);

  useEffect(() => {
    const bottomPadding =
      bottomSheetIndex === 0 ? 200 : bottomSheetIndex === 1 ? 300 : 400;

    mapRef.current?.fitToCoordinates([driverLocation, destination], {
      edgePadding: {
        top: 80,
        right: 50,
        bottom: bottomPadding,
        left: 50,
      },
      animated: true,
    });
  }, [bottomSheetIndex]);

  const handleCenter = () => {
    mapRef.current?.animateToRegion({
      latitude: driverLocation.latitude,
      longitude: driverLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${driverLocation.latitude},${driverLocation.longitude}&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;

    Linking.openURL(url);
  };
  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: driverLocation.latitude,
          longitude: driverLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        scrollEnabled={true}
        zoomEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
      >
        {/* DRIVER */}
        <Marker.Animated coordinate={animatedRegion} anchor={{ x: 0.5, y: 1 }}>
          <Image
            source={bikeIcon}
            style={{
              width: 40,
              height: 40,
              resizeMode: "contain",
            }}
          />
        </Marker.Animated>

        {/* DESTINATION */}
        <Marker coordinate={destination}>
          <Image
            source={destiIcon}
            style={{
              width: 40,
              height: 40,
              resizeMode: "contain",
            }}
          />
        </Marker>

        {/* ROUTE */}
        <Polyline
          coordinates={routeCoords}
          strokeWidth={5}
          strokeColor="#2E7D32"
        />
      </MapView>

      {/* INFO PANEL */}
      <View style={styles.infoBox}>
        <View style={styles.row}>
          <Text style={styles.label}>Distance</Text>
          <Text style={styles.value}>{distance || "--"}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Distance in Time</Text>
          <Text style={styles.value}>{duration || "--"}</Text>
        </View>
      </View>
      <View style={styles.floatingContainer}>
        {/* CENTER BUTTON */}
        <TouchableOpacity style={styles.fab} onPress={handleCenter}>
          <Image source={centerIcon} style={styles.fabIcon} />
        </TouchableOpacity>

        {/* GOOGLE MAP BUTTON */}
        <TouchableOpacity style={styles.fab} onPress={openGoogleMaps}>
          <Image source={mapIcon} style={styles.fabIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LiveTrackingMap;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  driverMarker: {
    backgroundColor: "#2E7D32",
    padding: 8,
    borderRadius: 20,
  },

  destinationMarker: {
    backgroundColor: "#D32F2F",
    padding: 8,
    borderRadius: 20,
  },

  icon: {
    color: "#fff",
    fontSize: 12,
  },

  infoBox: {
    position: "absolute",
    top: 0,
    width: "100%",
    backgroundColor: "#fafff1",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  label: {
    color: Colors.gray600,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  value: {
    color: Colors.darkGreen,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
  floatingContainer: {
    position: "absolute",
    right: 20,
    top: 120, // 🔥 above bottom sheet
    alignItems: "center",
  },

  fab: {
    backgroundColor: "#fff",
    width: 40,
    height: 40,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    width: 30,
    height: 30,
    resizeMode: "cover",
  },
});
