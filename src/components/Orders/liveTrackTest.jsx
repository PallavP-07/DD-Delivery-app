import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Linking,
  TouchableOpacity,
  Platform,
} from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import axios from "axios";
import bikeIcon from "../../../assets/png/new.png";
import destiIcon from "../../../assets/png/location-pin.png";
import { Colors, fontStyle, Typography } from "../../theme";
import centerIcon from "../../../assets/png/center.png";
import mapIcon from "../../../assets/png/map.png";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

/* ================= COMPONENT ================= */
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
const LiveTrackingMap = ({ driverLocation, destination, bottomSheetIndex }) => {
  const mapRef = useRef(null);
  const fetchingRoute = useRef(false);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");

  const lastDriverLocation = useRef(driverLocation);
  const lastRouteFetchTime = useRef(0);
  const fitTimeout = useRef(null);

  /* ================= SAFETY ================= */
  if (!driverLocation || !destination) return null;

  /* ================= ANIMATED DRIVER ================= */
  const animatedRegionRef = useRef(null);

  if (!animatedRegionRef.current) {
    animatedRegionRef.current = new AnimatedRegion({
      latitude: driverLocation.latitude,
      longitude: driverLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  }

  const getDistanceMeters = (a, b) => {
    const R = 6371000;

    const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;

    const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;

    const lat1 = (a.latitude * Math.PI) / 180;
    const lat2 = (b.latitude * Math.PI) / 180;

    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };

  /* ================= DRIVER MOVE ================= */
  useEffect(() => {
    const prev = lastDriverLocation.current;
    if (!prev) return;

    const movedDistance = getDistanceMeters(prev, driverLocation);
    if (movedDistance < 15) return; // 🔋 ignore small movement

    lastDriverLocation.current = driverLocation;

    animatedRegionRef.current
      .timing({
        latitude: driverLocation.latitude,
        longitude: driverLocation.longitude,
        duration: 800,
        useNativeDriver: false,
      })
      .start();

    // 🎯 Smooth camera follow
    mapRef.current?.animateCamera(
      {
        center: driverLocation,
        zoom: 16,
      },
      { duration: 800 },
    );

    maybeFetchRoute(movedDistance);
  }, [driverLocation]);

  useEffect(() => {
    if (driverLocation?.latitude && destination?.latitude) {
      maybeFetchRoute(Number.MAX_SAFE_INTEGER);
    }
  }, [destination, driverLocation]);

  useEffect(() => {
    return () => {
      if (fitTimeout.current) {
        clearTimeout(fitTimeout.current);
      }
    };
  }, []);
  /* ================= ROUTE ================= */
  const maybeFetchRoute = async (movedDistance) => {
    const now = Date.now();

    const MIN_TIME = 60000;
    const MIN_DISTANCE = 200;

    if (
      !driverLocation?.latitude ||
      !driverLocation?.longitude ||
      !destination?.latitude ||
      !destination?.longitude
    ) {
      return;
    }

    if (
      now - lastRouteFetchTime.current < MIN_TIME &&
      movedDistance < MIN_DISTANCE
    )
      return;

    lastRouteFetchTime.current = now;

    if (fetchingRoute.current) {
      return;
    }

    fetchingRoute.current = true;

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

      const route = res.data.routes?.[0];
      if (!route) return;
      if (!route?.overview_polyline?.points) {
        return;
      }

      const points = route.overview_polyline.points;

      const decoded = decodePolyline(points);
      setRouteCoords(decoded);

      const leg = route.legs?.[0];
      setDistance(leg?.distance?.text || "--");
      setDuration(leg?.duration?.text || "--");

      safeFit();
    } catch (err) {
      console.log("Route error:", err);
    } finally {
      fetchingRoute.current = false;
    }
  };

  /* ================= SAFE FIT ================= */
  const safeFit = () => {
    clearTimeout(fitTimeout.current);

    fitTimeout.current = setTimeout(() => {
      mapRef.current?.fitToCoordinates([driverLocation, destination], {
        edgePadding: {
          top: 80,
          right: 50,
          bottom: 250,
          left: 50,
        },
        animated: true,
      });
    }, 300);
  };

  /* ================= BOTTOM SHEET EFFECT ================= */
  useEffect(() => {
    safeFit();
  }, [bottomSheetIndex]);

  /* ================= ACTIONS ================= */
  const handleCenter = () => {
    mapRef.current?.animateCamera({
      center: driverLocation,
      zoom: 16,
    });
  };

  const openGoogleMaps = async () => {
    const lat = destination.latitude;
    const lng = destination.longitude;

    const url =
      Platform.OS === "android"
        ? `google.navigation:q=${lat},${lng}&mode=d`
        : `comgooglemaps://?daddr=${lat},${lng}&directionsmode=driving`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
    } else {
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&origin=current+location&destination=${lat},${lng}&travelmode=two-wheeler`,
      );
    }
  };
  /* ================= RENDER ================= */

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
      >
        {/* DRIVER */}
        <Marker.Animated
          coordinate={animatedRegionRef.current}
          anchor={{ x: 0.5, y: 1 }}
        >
          <Image source={bikeIcon} style={styles.marker} />
        </Marker.Animated>

        {/* DESTINATION */}
        <Marker coordinate={destination}>
          <Image source={destiIcon} style={styles.marker} />
        </Marker>

        {routeCoords.length > 1 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={3}
            strokeColor="#2E7D32"
            lineCap="round"
            lineJoin="round"
            geodesic
          />
        )}
      </MapView>

      {/* INFO */}
      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <MaterialIcons name="route" size={18} color="#2E7D32" />
          <Text style={styles.infoText}>
            {distance ? `${distance} away` : "Locating route..."}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={18} color="#2E7D32" />
          <Text style={styles.infoText}>
            {duration ? `Reach in ${duration}` : "Calculating ETA..."}
          </Text>
        </View>
      </View>

      {/* FLOATING BUTTONS */}
      <View style={styles.floatingContainer}>
        <TouchableOpacity style={styles.fab} onPress={handleCenter}>
          <Image source={centerIcon} style={styles.fabIcon} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.fab} onPress={openGoogleMaps}>
          <Image source={mapIcon} style={styles.fabIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default React.memo(LiveTrackingMap);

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
  marker: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  infoText: {
    marginLeft: 8,
    color: Colors.darkGreen,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },
});
