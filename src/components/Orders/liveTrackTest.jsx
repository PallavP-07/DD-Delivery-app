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
import destiIcon from "../../../assets/png/home-pin.png";
import ResturantIcon from "../../../assets/png/resturant-pin.png";
import { Colors, fontStyle, Typography } from "../../theme";
import centerIcon from "../../../assets/png/center.png";
import mapIcon from "../../../assets/png/map.png";
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { HeadingSubscriber } from "expo-location/build/LocationSubscribers";
import { BlurView } from "expo-blur";
import { fs } from "../../utils/scale";

const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

const getBearing = (start, end) => {
  const lat1 = (start.latitude * Math.PI) / 180;
  const lat2 = (end.latitude * Math.PI) / 180;
  const dLng = ((end.longitude - start.longitude) * Math.PI) / 180;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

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
const LiveTrackingMap = ({
  driverLocation,
  destination,
  bottomSheetIndex,
  destinationType,
}) => {
  const mapRef = useRef(null);
  const fetchingRoute = useRef(false);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");
  const [bearing, setBearing] = useState(0);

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

  const destinationIcon =
    destinationType === "restaurant" ? ResturantIcon : destiIcon;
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

    const nextBearing = getBearing(prev, driverLocation);
    setBearing(nextBearing);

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
        pitch: 45,
        heading: nextBearing,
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
      pitch: 45,
    });
  };

  const openGoogleMaps = async () => {
    const lat = destination.latitude;
    const lng = destination.longitude;

    const url =
      Platform.OS === "android"
        ? `google.navigation:q=${lat},${lng}&mode=l`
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
        showsBuildings
        showsTraffic={false}
        showsIndoors={false}
        showsIndoorLevelPicker={false}
        showsCompass={false}
      >
        {/* DRIVER */}
        <Marker.Animated
          coordinate={animatedRegionRef.current}
          flat
          rotation={bearing}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <Image source={bikeIcon} style={styles.marker} />
        </Marker.Animated>

        {/* DESTINATION */}
        <Marker coordinate={destination}>
          <Image source={destinationIcon} style={styles.marker} />
        </Marker>

        {routeCoords.length > 1 && (
          <>
            <Polyline
              coordinates={routeCoords}
              strokeWidth={10}
              strokeColor="rgba(25, 153, 6, 0.18)"
            />
            <Polyline
              coordinates={routeCoords}
              strokeWidth={4}
              strokeColor="#4ab93d"
              lineCap="round"
              lineJoin="round"
              geodesic
            />
          </>
        )}
      </MapView>

      {/* INFO */}
      {/* <View style={styles.infoBox}>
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
      </View> */}

      {/* PREMIUM TOP TRACKER CARD */}
      <View style={styles.trackerCard}>
        <BlurView
          intensity={70}
          tint="light"
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.trackerHeader}>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Live tracking</Text>
          </View>

          <View style={styles.destinationPill}>
            <Text style={styles.destinationPillText}>
              {destinationType === "restaurant"
                ? "Restaurant Pickup"
                : "Home Delivery"}
            </Text>
          </View>
        </View>

        <View style={styles.tripleStats}>
          <View style={styles.statBox}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Ionicons name="time-outline" size={14} color="#2E7D32" />
              <Text style={styles.statLabel}>ETA</Text>
            </View>
            <Text style={styles.statValue}>{duration ? duration : "--"}</Text>
          </View>

          <View style={styles.statBox}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <MaterialIcons name="route" size={14} color="#2E7D32" />
              <Text style={styles.statLabel}>Distance</Text>
            </View>
            <Text style={styles.statValue}>{distance ? distance : "--"}</Text>
          </View>

          <View style={styles.statBox}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Ionicons name="location-outline" size={14} color="#2E7D32" />
              <Text style={styles.statLabel}>Mode</Text>
            </View>
            <Text style={styles.statValue}>Bike</Text>
          </View>
        </View>
      </View>
      {/* FLOATING BUTTONS */}
      <View style={styles.floatingContainer}>
        <TouchableOpacity style={styles.fab} onPress={handleCenter}>
          <View style={styles.fabInner}>
            <Ionicons
              name="locate-outline"
              size={24}
              color={Colors.darkGreen}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.fab} onPress={openGoogleMaps}>
          <View style={styles.fabInner}>
            <FontAwesome5
              name="map-marked-alt"
              size={24}
              color={Colors.darkGreen}
            />
          </View>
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
    fontSize: fs(12),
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
    top: 180, // 🔥 above bottom sheet
    alignItems: "center",
  },

  fab: {
    backgroundColor: "#fff",
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },

  fabInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(46, 125, 50, 0.08)",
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
  trackerCard: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    borderRadius: 16,
    padding: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
    backgroundColor: "rgba(0, 0, 0, 0.32)",
  },

  trackerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(244, 255, 245, 0.46)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#20A84A",
    marginRight: 6,
  },

  statusText: {
    color: Colors.darkGreen,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  destinationPill: {
    backgroundColor: "rgba(244, 255, 248, 0.38)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },

  destinationPillText: {
    color: Colors.darkGreen,
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },

  mainInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(32, 168, 74, 0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  mainInfoContent: {
    flex: 1,
  },

  titleText: {
    color: Colors.darkGreen,
    fontSize: fs(16),
    fontFamily: fontStyle.bold,
    marginBottom: 3,
  },

  subtitleText: {
    color: Colors.darkGreen,
    fontSize: fs(12.5),
    fontFamily: fontStyle.medium,
  },

  tripleStats: {
    flexDirection: "row",
    gap: 10,
  },

  statBox: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: "#f6fbf6",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 0.8,
    borderColor: "rgba(46, 125, 50, 0.08)",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  statLabel: {
    marginTop: 2,
    color: "#6B7C70",
    fontSize: fs(10),
    fontFamily: fontStyle.medium,
  },

  statValue: {
    marginTop: 2,
    color: "#123B18",
    fontSize: fs(12),
    fontFamily: fontStyle.bold,
  },
});
