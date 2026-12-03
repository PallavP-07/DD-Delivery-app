import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Modal,
  ScrollView,
  StatusBar,
  Keyboard,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useRef, useState, useCallback } from "react";
import { useAddressStore } from "../../store/address.store";
import { ENV } from "../../constants/env";
import { Colors, fontStyle, Typography } from "../../theme";

import SearchBar from "./SearchBar";
import { fs } from "../../utils/scale";

const DEFAULT_REGION = {
  latitude: 19.2183, // Thane
  longitude: 72.9781,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function AddressPickerModal({ visible, onClose }) {
  const { setAddressData } = useAddressStore();
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [loading, setLoading] = useState(true);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualAddress, setManualAddress] = useState({
    room: "",
    floor: "",
    building: "",
    landmark: "",
    pincode: "",
  });
  const [errors, setErrors] = useState();
  const [isFormValid, setIsFormValid] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const lastRegionRef = useRef(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  // 🔥 ONLY IMPORTANT PARTS SHOWN (logic + fixes + autocomplete)
  const mapRef = useRef(null);
  const debounceRef = useRef(null);
  const searchTimeout = useRef(null);
  const controllerRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [searchText, setSearchText] = useState("");

  // ================= PINCODE LOOKUP =================
  const [loadingPincode, setLoadingPincode] = useState(false);
  const [postOfficeOptions, setPostOfficeOptions] = useState([]);
  const [selectedPostOffice, setSelectedPostOffice] = useState(null);
  const [pincodeError, setPincodeError] = useState("");
  const pincodeRequestRef = useRef(0);

  const selectPostOffice = (item) => {
    if (!item?.raw) return;

    const office = item.raw;
    const city = office.District?.trim() || office.Taluk?.trim() || "";
    const state = office.State?.trim() || "";
    const landmark = [office.Name, city, state, "India"]
      .filter(Boolean)
      .join(", ");

    setSelectedPostOffice(item);
    setManualAddress((prev) => ({ ...prev, landmark }));
    setErrors((prev) => ({ ...prev, landmark: "", pincode: "" }));
    setPincodeError("");
  };

  const fetchPincodeDetails = async (pincode) => {
    const requestId = ++pincodeRequestRef.current;

    setPincodeError("");
    setSelectedPostOffice(null);
    setPostOfficeOptions([]);
    setManualAddress((prev) => ({ ...prev, landmark: "" }));

    if (!/^\d{6}$/.test(pincode)) {
      setLoadingPincode(false);
      return;
    }

    try {
      setLoadingPincode(true);

      const response = await fetch(
        `https://api.postalpincode.in/pincode/${pincode}`,
      );
      if (!response.ok) throw new Error("Pincode lookup failed");

      const data = await response.json();
      if (requestId !== pincodeRequestRef.current) return;

      const result = data?.[0];
      const offices =
        result?.Status === "Success" && Array.isArray(result.PostOffice)
          ? result.PostOffice
          : [];

      if (offices.length === 0) {
        setPincodeError(
          result?.Message || "Invalid pincode or no post office found",
        );
        return;
      }

      const options = offices.map((office, index) => ({
        label: office?.Name || `Post Office ${index + 1}`,
        value: `${office?.Name || "post-office"}-${index}`,
        raw: office,
      }));

      setPostOfficeOptions(options);

      // Automatically select the post office when only one is returned.
      if (options.length === 1) {
        selectPostOffice(options[0]);
      }
    } catch (error) {
      if (requestId === pincodeRequestRef.current) {
        console.log("Pincode lookup error:", error);
        setPincodeError("Unable to fetch pincode details. Please try again.");
      }
    } finally {
      if (requestId === pincodeRequestRef.current) {
        setLoadingPincode(false);
      }
    }
  };

  // ================= SEARCH (AUTOCOMPLETE) =================

  const handleSearch = (text) => {
    setSearchText(text);

    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(async () => {
      if (text.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        if (controllerRef.current) {
          controllerRef.current.abort();
        }

        controllerRef.current = new AbortController();

        const res = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${text}&key=${ENV.MAP_API_KEY}&components=country:in`,
          { signal: controllerRef.current.signal },
        );

        const data = await res.json();

        setSuggestions(data.predictions || []);
      } catch (err) {
        console.log("Autocomplete error:", err);
      }
    }, 400);
  };

  // ================= SELECT PLACE =================

  const handleSelectPlace = async (placeId) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${ENV.MAP_API_KEY}`,
      );

      const data = await res.json();
      const loc = data.result.geometry.location;

      const newRegion = {
        latitude: loc.lat,
        longitude: loc.lng,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);

      setSelectedLocation({
        latitude: loc.lat,
        longitude: loc.lng,
        displayAddress: data.result.formatted_address,
        fullAddress: data.result.formatted_address, // ✅ FIX
      });

      setSearchText(data.result.name);
      setSuggestions([]);
    } catch (err) {
      console.log("Place details error:", err);
    }
  };

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const resetManualForm = () => {
    pincodeRequestRef.current += 1;
    setManualAddress({
      room: "",
      floor: "",
      building: "",
      pincode: "",
      landmark: "",
    });
    setPostOfficeOptions([]);
    setSelectedPostOffice(null);
    setLoadingPincode(false);
    setPincodeError("");
    setErrors({});
    setIsFormValid(false);
  };
  // Reset form when modal opens/closes
  useEffect(() => {
    if (!visible) {
      setSelectedLocation(null);
    }
    if (visible) {
      StatusBar.setBarStyle("light-content");

      setLoading(true);
      resetManualForm();
      setErrors({});
      setIsFormValid(false);
      loadLocation();
    } else {
      StatusBar.setBarStyle("default");
    }

    return () => {
      StatusBar.setBarStyle("default");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      Keyboard.dismiss();
    };
  }, [visible]);

  const loadLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setLoading(false); // ✅ FIX
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newRegion = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);

      const geo = await Location.reverseGeocodeAsync(newRegion);
      if (geo[0]) {
        setSelectedLocation({
          latitude: newRegion.latitude,
          longitude: newRegion.longitude,
          displayAddress: [geo[0].name, geo[0].street, geo[0].city]
            .filter()
            .join(", "),
          fullAddress: "",
        });
      }
    } catch (error) {
      console.log("Location error:", error);
    } finally {
      setLoading(false); // ✅ ALWAYS stop loader
    }
  };
  const onRegionChangeComplete = useCallback((reg) => {
    if (
      lastRegionRef.current &&
      Math.abs(lastRegionRef.current.latitude - reg.latitude) < 0.0005
    ) {
      return;
    }

    lastRegionRef.current = reg;

    setSelectedLocation({
      latitude: reg.latitude,
      longitude: reg.longitude,
      displayAddress: "Fetching...",
      fullAddress: "", // ✅ FIX
      isComplete: false,
    });

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const geo = await Location.reverseGeocodeAsync(reg);

        const addr = geo?.[0]
          ? [geo[0].name, geo[0].street, geo[0].city].filter(Boolean).join(", ")
          : "Selected location";

        setSelectedLocation((prev) =>
          prev
            ? {
                ...prev,
                displayAddress: addr,
                fullAddress: addr, // ✅ FIX
              }
            : prev,
        );
      } catch {
        console.log("Reverse geocode error");
      }
    }, 700);
  }, []);
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const validateField = useCallback((field, value, nextAddress) => {
    let error;

    switch (field) {
      case "building":
        if (!value) error = "Building / Complex name is required";
        break;

      case "landmark":
        if (!value) error = "Please enter a nearby landmark";
        break;

      case "pincode":
        if (!value) error = "Pincode is required";
        else if (!/^\d{6}$/.test(value))
          error = "Pincode must be exactly 6 digits";
        break;
    }

    setErrors((prev) => {
      const nextErrors = { ...prev, [field]: error };

      const hasEmptyRequired =
        !nextAddress.building || !nextAddress.landmark || !nextAddress.pincode;

      const hasErrors = Object.values(nextErrors).some(Boolean);

      setIsFormValid(!hasEmptyRequired && !hasErrors);

      return nextErrors;
    });
  }, []);

  const handleManualInputChange = useCallback(
    (field, value) => {
      const clean =
        field === "pincode" ? value.replace(/\D/g, "").slice(0, 6) : value;

      if (field === "pincode") {
        // Invalidate any request for the previous pincode.
        pincodeRequestRef.current += 1;
        setSelectedPostOffice(null);
        setPostOfficeOptions([]);
        setPincodeError("");
        setLoadingPincode(false);
      }

      setManualAddress((prev) => {
        const nextAddress = {
          ...prev,
          [field]: clean,
          ...(field === "pincode" ? { landmark: "" } : {}),
        };

        // Validate immediately using the next values.
        validateField(field, clean, nextAddress);

        return nextAddress;
      });

      if (field === "pincode" && clean.length === 6) {
        fetchPincodeDetails(clean);
      }
    },
    [validateField],
  );

  const handleSaveManual = () => {
    if (!selectedLocation) return;

    if (!/^\d{6}$/.test(manualAddress.pincode) || !manualAddress.landmark) {
      setPincodeError("Enter a valid pincode and select a post office.");
      return;
    }

    if (postOfficeOptions.length > 1 && !selectedPostOffice) {
      setPincodeError("Please select a post office for this pincode.");
      return;
    }

    // ✅ save to store (your format)
    setAddressData({
      room: manualAddress.room,
      floor: manualAddress.floor,
      building: manualAddress.building,
      landmark: manualAddress.landmark,
      pincode: manualAddress.pincode,
      latitude: selectedLocation.latitude.toString(),
      longitude: selectedLocation.longitude.toString(),
    });

    // ✅ update UI (important)
    const display = [
      manualAddress.room,
      manualAddress.building,
      manualAddress.landmark,
      manualAddress.pincode,
    ]
      .filter(Boolean)
      .join(", ");

    setSelectedLocation((prev) =>
      prev
        ? {
            ...prev,
            displayAddress: display || prev.displayAddress,
          }
        : prev,
    );

    setShowManualForm(false);
  };

  const handleDoneWithMap = () => {
    if (!selectedLocation) return;

    // ❗ minimal validation (not strict)
    if (!manualAddress.building || !manualAddress.pincode) {
      setShowManualForm(true);
      return;
    }

    setAddressData({
      latitude: selectedLocation.latitude.toString(),
      longitude: selectedLocation.longitude.toString(),
    });

    onClose();
  };
  if (loading) {
    return (
      <Modal visible={visible} transparent statusBarTranslucent>
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#63B82F" />
          <Text style={styles.loaderText}>Finding your location…</Text>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View style={styles.fullOverlay}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Map Section */}
        <View style={styles.mapSection}>
          <MapView
            style={StyleSheet.absoluteFillObject}
            ref={mapRef}
            region={region || DEFAULT_REGION}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation
            showsMyLocationButton={false}
            zoomEnabled={!showManualForm}
            scrollEnabled={!showManualForm}
          />
          <View style={styles.mapOverlay} />
          <View style={styles.topBar}>
            <View style={{ flex: 1 }}>
              <SearchBar
                value={searchText}
                showMicIcon={false}
                onChangeText={handleSearch}
                placeholder="Search location..."
              />

              {/* 🔥 AUTOCOMPLETE DROPDOWN */}
              {suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  <ScrollView keyboardShouldPersistTaps="handled">
                    {suggestions.map((item) => (
                      <TouchableOpacity
                        key={item.place_id}
                        style={styles.suggestionItem}
                        onPress={() => handleSelectPlace(item.place_id)}
                      >
                        <Text style={styles.suggestionText}>
                          {item.description}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.topCloseBtn} onPress={onClose}>
              <Text style={{ color: "#fff", fontSize: fs(18) }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.locationPin}>
            <Image
              source={require("../../../assets/png/location-pin.png")}
              style={styles.pinIcon}
            />
          </View>
          <TouchableOpacity
            style={{
              position: "absolute",
              bottom: 20,
              right: 20,
              backgroundColor: "#fff",
              padding: 10,
              borderRadius: 8,
              elevation: 3,
            }}
            onPress={loadLocation}
          >
            <Text>📍 Current</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Content */}
        <View style={styles.bottomContent}>
          <View style={styles.addressPreview}>
            <Text style={styles.addressLabel}>
              {manualAddress.building
                ? "Complete Address"
                : "Selected Location"}
            </Text>
            <Text style={styles.addressText}>
              {manualAddress.building
                ? `${manualAddress.building}, ${manualAddress.pincode}`
                : selectedLocation?.displayAddress || "Move map to select"}
            </Text>
          </View>

          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.manualBtn}
              onPress={() => setShowManualForm(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.manualBtnText}>Full Address</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!manualAddress.building || !manualAddress.pincode}
              style={[
                styles.doneBtn,
                (!manualAddress.building || !manualAddress.pincode) &&
                  styles.doneBtnDisabled,
              ]}
              onPress={handleDoneWithMap}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showManualForm && (
          <View style={styles.manualOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => {
                setShowManualForm(false);
                Keyboard.dismiss();
              }}
            />

            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={{ flex: 1, justifyContent: "flex-end" }}
              keyboardVerticalOffset={20}
            >
              <View
                style={[
                  styles.manualSheet,
                  { paddingBottom: keyboardHeight || 20 },
                ]}
              >
                <View style={styles.sheetHeader}>
                  <View>
                    <Text style={styles.sheetTitle}>Personal Address</Text>
                    <Text style={{ fontSize: fs(12), color: "#1d1d1d" }}>
                      Fill Remaining Address Details.
                    </Text>
                  </View>

                  {/* ✅ CLOSE BUTTON WORKING */}
                  <TouchableOpacity
                    onPress={() => {
                      setShowManualForm(false);
                      Keyboard.dismiss();
                      resetManualForm();
                    }}
                  >
                    <Text style={styles.cancelHeaderText}>Close</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
                >
                  {/* ROW */}
                  <View style={styles.inputRow}>
                    <TextInput
                      placeholder="Room No"
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.room}
                      placeholderTextColor="#464646"
                      onChangeText={(text) =>
                        handleManualInputChange("room", text)
                      }
                    />

                    <TextInput
                      placeholder="Floor"
                      style={[styles.input, styles.halfInput]}
                      value={manualAddress.floor}
                      placeholderTextColor="#373737"
                      onChangeText={(text) =>
                        handleManualInputChange("floor", text)
                      }
                    />
                  </View>

                  {/* BUILDING */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Building / Complex *"
                      style={[
                        styles.input,
                        errors.building && styles.inputError,
                      ]}
                      value={manualAddress.building}
                      placeholderTextColor="#424242"
                      onChangeText={(text) =>
                        handleManualInputChange("building", text)
                      }
                    />
                    {errors.building && (
                      <Text style={styles.errorText}>{errors.building}</Text>
                    )}
                  </View>

                  {/* PINCODE */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Pincode *"
                      keyboardType="number-pad"
                      maxLength={6}
                      style={[
                        styles.input,
                        (errors.pincode || pincodeError) && styles.inputError,
                      ]}
                      value={manualAddress.pincode}
                      placeholderTextColor="#414141"
                      onChangeText={(text) =>
                        handleManualInputChange("pincode", text)
                      }
                    />
                    {errors.pincode && (
                      <Text style={styles.errorText}>{errors.pincode}</Text>
                    )}
                    {loadingPincode && (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          marginTop: 8,
                        }}
                      >
                        <ActivityIndicator size="small" color="#63B82F" />
                        <Text
                          style={{ marginLeft: 8, color: "#555", fontSize: fs(12) }}
                        >
                          Fetching pincode details...
                        </Text>
                      </View>
                    )}
                    {!!pincodeError && (
                      <Text style={styles.errorText}>{pincodeError}</Text>
                    )}
                  </View>

                  {/* SELECT POST OFFICE WHEN PINCODE HAS MULTIPLE MATCHES */}
                  {postOfficeOptions.length > 1 && (
                    <View style={styles.inputWrapper}>
                      <Text
                        style={{
                          marginBottom: 8,
                          color: "#424242",
                          fontSize: fs(13),
                        }}
                      >
                        Select Post Office *
                      </Text>
                      {postOfficeOptions.map((item) => (
                        <TouchableOpacity
                          key={item.value}
                          onPress={() => selectPostOffice(item)}
                          style={{
                            padding: 12,
                            borderWidth: 1,
                            borderColor:
                              selectedPostOffice?.value === item.value
                                ? "#63B82F"
                                : "#ddd",
                            borderRadius: 8,
                            marginBottom: 6,
                            backgroundColor:
                              selectedPostOffice?.value === item.value
                                ? "#F1F9EB"
                                : "#fff",
                          }}
                        >
                          <Text style={{ color: "#333" }}>{item.label}</Text>
                          <Text
                            style={{
                              color: "#777",
                              fontSize: fs(12),
                              marginTop: 3,
                            }}
                          >
                            {[item.raw?.District, item.raw?.State]
                              .filter(Boolean)
                              .join(", ")}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* LANDMARK - AUTO-FILLED FROM PINCODE AND READ ONLY */}
                  <View style={styles.inputWrapper}>
                    <TextInput
                      placeholder="Landmark / Location (from pincode)"
                      style={[
                        styles.input,
                        {
                          backgroundColor: "#F0F0F0",
                          color: "#666",
                        },
                      ]}
                      value={manualAddress.landmark}
                      placeholderTextColor="#626262"
                      editable={false}
                    />
                    {errors.landmark && (
                      <Text style={styles.errorText}>{errors.landmark}</Text>
                    )}
                  </View>

                  {/* BUTTON */}
                  <TouchableOpacity
                    style={[styles.saveBtn]}
                    onPress={handleSaveManual}
                    // disabled={!isFormValid}
                  >
                    <Text style={styles.saveBtnText}>Save & Continue</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  /* ================= ROOT ================= */

  fullOverlay: {
    flex: 1,
    backgroundColor: "#000",
  },

  /* ================= MAP ================= */

  mapSection: {
    flex: 1,
    position: "relative",
  },

  locationPin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -24,
    marginTop: -48,
    zIndex: 10,
  },

  pinIcon: {
    width: 48,
    height: 48,
  },

  closeBtn: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 22,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  mapOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: "rgba(0, 0, 0, 0.61)",
  },
  closeText: {
    fontSize: fs(18),
    fontWeight: "600",
    color: "#333",
  },

  /* ================= MAP FALLBACK ================= */

  mapDisabledContainer: {
    flex: 1,
    backgroundColor: "#1F2937",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  topBar: {
    position: "absolute",
    top: 60,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 20,
  },

  topCloseBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  mapDisabledIcon: {
    width: 64,
    height: 64,
    tintColor: "#63B82F",
    marginBottom: 20,
  },

  mapDisabledTitle: {
    fontSize: fs(20),
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 8,
  },

  mapDisabledText: {
    fontSize: fs(14),
    color: "#D1D5E0",
    textAlign: "center",
    lineHeight: 20,
  },

  /* ================= BOTTOM CARD ================= */

  bottomContent: {
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    height: 300,
    zIndex: 20,
    justifyContent: "space-between",
  },

  addressPreview: {
    padding: 16,
  },

  addressLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.gray700,
    marginBottom: 4,
  },

  addressText: {
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
    color: Colors.textDark,
  },

  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
    gap: 20,
  },

  manualBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#63B82F",
    alignItems: "center",
    flex: 1,
  },

  manualBtnText: {
    color: "#63B82F",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  doneBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    justifyContent: "center",
    backgroundColor: Colors.primary,
    alignItems: "center",
  },

  doneBtnDisabled: {
    backgroundColor: "#D1F2D5",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  doneBtnText: {
    color: "#FFF",
    fontFamily: fontStyle.regular,
    fontSize: Typography.body,
  },

  /* ================= MANUAL MODAL ================= */

  manualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },

  manualSheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    zIndex: 20,
    maxHeight: "85%",
  },

  sheetHeader: {
    flexDirection: "row",
    marginBottom: 16,
    justifyContent: "space-between",
  },

  sheetTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
  },

  cancelHeaderText: {
    color: Colors.brandRed,
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
  },

  /* ================= FORM ================= */

  formContent: {
    paddingBottom: 40,
  },

  inputRow: {
    flexDirection: "row",
    gap: 12,
  },

  inputWrapper: {
    marginTop: 10,
  },

  input: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: fs(14),
    borderWidth: 1,
    borderColor: "#c0c0c0",
  },

  halfInput: {
    flex: 1,
  },

  inputError: {
    borderColor: "#EF4444",
  },

  errorText: {
    fontSize: fs(11),
    color: "#EF4444",
    marginTop: 4,
  },

  /* ================= BUTTON ================= */

  saveBtn: {
    backgroundColor: "#63B82F",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },

  saveBtnDisabled: {
    backgroundColor: "#D1F2D5",
  },

  saveBtnText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    color: Colors.textLight,
  },

  /* ================= LOADER ================= */

  loaderOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.85)",
  },

  loaderText: {
    color: "#FFF",
    marginTop: 16,
    fontSize: fs(15),
    fontWeight: "500",
  },

  suggestionsContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 6,
    maxHeight: 220,
    overflow: "hidden",
    elevation: 5,
    zIndex: 999,
  },

  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  suggestionText: {
    fontSize: fs(14),
    color: "#333",
  },
});
