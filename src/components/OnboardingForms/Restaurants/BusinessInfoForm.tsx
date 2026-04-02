import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import Divider from "@/components/common/Divider";
import TimeInput from "@/components/common/TimeInput";
import { SelectionItem, ToggleButton } from "@/components/common/selections";
import { useAddressStore } from "@/store/address.store";
import AddressPickerModal from "@/components/common/AddressMapModel";
import { useOnboardingStore } from "@/store/onboarding.store";
import CommonDropdown from "@/components/common/CommonDropDown";
import RestaurantAddressModal from "./RestaurantAddressModal";
import { Validators } from "@/utils/validator";
import Toast from "react-native-toast-message";

const ALL_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const PERCENTAGE_OPTIONS = Array.from({ length: 15 }, (_, i) => {
  const value = (i + 1).toString(); // 1 → 15
  return { label: `${value}%`, value };
});

export const CATEGORY_OPTIONS = [
  { label: "Restaurant", value: "Restaurant" },
  { label: "Catering Services", value: "Catering" },
  { label: "Tiffin Services", value: "Tiffin_service" },
  { label: "Home Chefs", value: "Home_chef" },
  {
    label: "Restaurants & Catering Services",
    value: "Restaurant_catering",
  },
];

type StepFormProps = {
  onSuccess: () => void;
};

const BusinessInfoForm = ({ onSuccess }: StepFormProps) => {
  const router = useRouter();
  const { addressData } = useAddressStore();
  const [open, setOpen] = useState(false);

  const [ownerName, setOwnerName] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [address, setAddress] = useState("");
  const [isVeg, setIsVeg] = useState<boolean>(true);
  const [businessPercentage, setBusinessPercentage] = useState<{
    label: string;
    value: string;
  } | null>(null);
  const [latitude, setLatitude] = useState<string | null>(null);
  const [longitude, setLongitude] = useState<string | null>(null);
  const [mediaData, setMediaData] = useState<{
    directions?: string;
    images?: {
      front?: any;
      right?: any;
      left?: any;
      kitchen?: any;
    };
    audio?: any;
  }>({});

  // Contact
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsappSame, setWhatsappSame] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [restaurantPercentage, setRestaurantPercentage] = useState<{
    label: string;
    value: string;
  } | null>(null);

  const [cateringPercentage, setCateringPercentage] = useState<{
    label: string;
    value: string;
  } | null>(null);
  // Category
  const [businessCategory, setBusinessCategory] = useState<{
    label: string;
    value: string;
  } | null>(null);

  // Days & Timing
  const [workingDays, setWorkingDays] = useState<string[]>(ALL_DAYS);
  const [openingTime, setOpeningTime] = useState<Date>(new Date());
  const [closingTime, setClosingTime] = useState<Date>(new Date());
  const [timeError, setTimeError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    ownerName?: string;
    restaurantName?: string;
    email?: string;
    mobile?: string;
    whatsapp?: string;
  }>({});
  const {
    addVendorBusinessInfo,
    getVendorBusinessInfo,
    actionLoading,
    statusLoading,
  } = useOnboardingStore();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const toggleDay = (day: string) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };
  useEffect(() => {
    const loadBusinessInfo = async () => {
      try {
        const res = await getVendorBusinessInfo();
        if (!res?.data) return;

        const { businessInfo, addressDetails, workingDays } = res.data;

        // ---------- BUSINESS INFO ----------
        setOwnerName(businessInfo?.owner_full_name ?? "");
        setRestaurantName(businessInfo?.restaurant_name ?? "");
        setEmail(businessInfo?.email ?? "");
        setMobile(businessInfo?.mobile_number ?? "");
        setWhatsappNumber(businessInfo?.whatsapp_number ?? "");

        // ---------- CATEGORY (OBJECT MATCH) ----------
        setBusinessCategory(
          CATEGORY_OPTIONS.find(
            (c) => c.value === businessInfo?.business_category,
          ) || null,
        );

        // ---------- ADDRESS ----------
        setAddress(addressDetails?.building_complex_name ?? "");
        setLatitude(addressDetails?.latitude ?? null);
        setLongitude(addressDetails?.longitude ?? null);

        // ---------- WORKING DAYS ----------
        if (Array.isArray(workingDays)) {
          setWorkingDays(workingDays.map((d) => d.day));
        }

        // ---------- TIMINGS ----------
        if (workingDays?.length > 0) {
          setOpeningTime(new Date(`1970-01-01T${workingDays[0].opening_time}`));
          setClosingTime(new Date(`1970-01-01T${workingDays[0].closing_time}`));
        }
      } catch (e) {
        console.log("❌ Failed to fetch business info", e);
      }
    };

    loadBusinessInfo();
  }, []);
  const isRestaurantAndCatering =
    businessCategory?.value === "Restaurant_catering";

  // when user comes back from /address with params, update local state
  useEffect(() => {
    if (addressData) {
      setAddress(addressData.address);
      setLatitude(addressData.latitude);
      setLongitude(addressData.longitude);
    }
  }, [addressData]);

  useEffect(() => {
    if (!isRestaurantAndCatering) {
      setRestaurantPercentage(null);
      setCateringPercentage(null);
    }
  }, [isRestaurantAndCatering]);

  if (statusLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading business info...</Text>
      </View>
    );
  }
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const appendIfExists = (fd: FormData, key: string, file?: any) => {
    if (!file) return;

    const asset = file?.assets?.[0] ?? file;
    if (!asset?.uri) return;

    fd.append(key, {
      uri: asset.uri,
      name: asset.fileName || asset.name || `${key}.jpg`,
      type: asset.mimeType || asset.type || "image/jpeg",
    } as any);
  };
  const validateTimings = (open: Date, close: Date) => {
    if (!open || !close) {
      return "Please select both opening and closing time.";
    }

    const openMinutes = open.getHours() * 60 + open.getMinutes();
    const closeMinutes = close.getHours() * 60 + close.getMinutes();

    if (closeMinutes === openMinutes) {
      return "Opening and closing time cannot be the same.";
    }

    if (closeMinutes < openMinutes) {
      return "Closing time must be after opening time.";
    }

    const minDuration = 60;

    if (closeMinutes - openMinutes < minDuration) {
      return "Business hours must be at least 1 hour.";
    }

    return null;
  };
  const isMediaComplete = () => {
    const images = mediaData?.images;

    return images?.front;
  };

  const handleSave = async () => {
    if (actionLoading) return;
    const newErrors: typeof errors = {};

    const ownerErr = Validators.name(ownerName, "Owner name");
    if (ownerErr) newErrors.ownerName = ownerErr;

    const restErr = Validators.required(restaurantName, "Restaurant name");
    if (restErr) newErrors.restaurantName = restErr;

    const emailErr = Validators.email(email);
    if (emailErr) newErrors.email = emailErr;

    const mobileErr = Validators.mobile(mobile);
    if (mobileErr) newErrors.mobile = mobileErr;

    if (!whatsappSame) {
      const waErr = Validators.mobile(whatsappNumber);
      if (waErr) newErrors.whatsapp = waErr;
    }
    if (!isMediaComplete()) {
      Toast.show({
        type: "error",
        text1: "Please open More Details and upload all images & audio",
      });
      setTimeout(() => {
        setOpen(true);
      }, 1000);

      return;
    }
    if (!address || !latitude || !longitude) {
      Toast.show({ type: "error", text1: "Please select address" });
      return;
    }

    if (!businessCategory) {
      Toast.show({ type: "error", text1: "Please select business category" });
      return;
    }
    if (workingDays.length === 0) {
      Toast.show({ type: "error", text1: "Select at least one working day" });
      return;
    }
    const timingError = validateTimings(openingTime, closingTime);
    if (timingError) {
      setTimeError(timingError);
      return;
    }
    setTimeError(null);

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;
    if (isRestaurantAndCatering) {
      if (!restaurantPercentage || !cateringPercentage) {
        Toast.show({
          type: "info",
          text1:
            "Please select business percentage for both Restaurant and Catering",
        });
        return;
      }
    } else {
      if (!businessPercentage) {
        Toast.show({
          type: "info",
          text1: "Please select business percentage",
        });
        return;
      }
    }
    const formData = new FormData();
    // ---------- BUSINESS PERCENTAGE ----------
    if (isRestaurantAndCatering) {
      formData.append("business_percentage", restaurantPercentage!.value);
      formData.append(
        "restaurant_and_catering_percentage",
        cateringPercentage!.value,
      );
    } else {
      formData.append("business_percentage", businessPercentage!.value);
    }
    // ---------- TEXT ----------
    formData.append("owner_full_name", ownerName);
    formData.append("restaurant_name", restaurantName);
    formData.append("email", email);
    formData.append("mobile_number", mobile);
    formData.append("whatsapp_number", whatsappSame ? mobile : whatsappNumber);
    formData.append("business_category", businessCategory.value);
    formData.append("is_veg", isVeg ? "1" : "0");
    formData.append("address", address);
    formData.append("building_complex_name", address || "NA");
    formData.append("latitude", latitude ?? "28.69150000");
    formData.append("longitude", longitude ?? "77.20100000");

    formData.append("working_days", JSON.stringify(workingDays));
    formData.append("opening_time", formatTime(openingTime));
    formData.append("closing_time", formatTime(closingTime));

    formData.append("shop_num", "NA");
    formData.append("floor", "0");
    formData.append("pincode", "400001");
    formData.append("landmark", "Near main road");
    // ---------- OPTIONAL MEDIA ----------
    appendIfExists(formData, "front_pic", mediaData?.images?.front);
    appendIfExists(formData, "right_angle_pic", mediaData?.images?.right);
    appendIfExists(formData, "left_angle_pic", mediaData?.images?.left);
    appendIfExists(formData, "kitchen_pic", mediaData?.images?.kitchen);
    appendIfExists(formData, "audio", mediaData?.audio);

    try {
      const res = await addVendorBusinessInfo(formData);
      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        text2: `You earned ${res?.starsEarned?.points} points ⭐`,
      });
      onSuccess();
    } catch (e: any) {
      Toast.show({
        type: "error",
        text1: e?.response?.data?.message || "Failed",
      });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* BASIC DETAILS */}
      <Text allowFontScaling={false} style={styles.sectionTitle}>
        Basic Details
      </Text>

      <FloatingInput
        label="Owner’s Full Name"
        required
        value={ownerName}
        error={errors.ownerName}
        onChange={(v) => {
          setOwnerName(v);
          if (errors.ownerName)
            setErrors((e) => ({ ...e, ownerName: undefined }));
        }}
      />
      <FloatingInput
        label="Restaurant Name"
        required
        value={restaurantName}
        error={errors.restaurantName}
        onChange={(v) => {
          setRestaurantName(v);
          if (errors.restaurantName)
            setErrors((e) => ({ ...e, restaurantName: undefined }));
        }}
      />

      {/* Address field behaves like a picker */}
      <TouchableOpacity
        onPress={() => setShowAddressModal(true)}
        activeOpacity={0.7}
      >
        <FloatingInput
          label="Address"
          required
          value={address}
          onChange={() => {}}
          editable={false}
          pointerEvents="none"
        />
      </TouchableOpacity>
      <PrimaryButton
        title="More Details"
        fullWidth
        onPress={() => setOpen(true)}
      />
      <Divider />

      {/* CONTACT DETAILS */}
      <Text allowFontScaling={false} style={styles.sectionTitle}>
        Owner Contact Details
      </Text>
      <Text allowFontScaling={false} style={styles.helperText}>
        To get updates on payments, customer complaints, order acceptance etc.
      </Text>

      <FloatingInput
        label="Email Address"
        required
        value={email}
        error={errors.email}
        onChange={(v) => {
          setEmail(v);
          if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
        }}
      />
      <Text allowFontScaling={false} style={styles.successText}>
        You will receive a verification email on this ID
      </Text>

      <FloatingInput
        label="Mobile Number"
        required
        maxLength={10}
        keyboardType="phone-pad"
        value={mobile}
        error={errors.mobile}
        onChange={(v) => {
          setMobile(v.replace(/\D/g, ""));
          if (errors.mobile) setErrors((e) => ({ ...e, mobile: undefined }));
        }}
      />

      <Text allowFontScaling={false} style={styles.helperText}>
        Provide your WhatsApp number to get insights on menu, ratings etc
      </Text>

      <SelectionItem
        type="radio"
        label="My WhatsApp number is same as above"
        selected={whatsappSame}
        onPress={() => setWhatsappSame(true)}
      />

      <SelectionItem
        type="radio"
        label="I have a different WhatsApp number"
        selected={!whatsappSame}
        onPress={() => setWhatsappSame(false)}
      />

      {!whatsappSame && (
        <>
          <FloatingInput
            label="WhatsApp Number"
            required
            keyboardType="phone-pad"
            maxLength={10}
            value={whatsappNumber}
            error={errors.whatsapp}
            onChange={(v) => {
              setWhatsappNumber(v.replace(/\D/g, ""));
              if (errors.whatsapp)
                setErrors((e) => ({ ...e, whatsapp: undefined }));
            }}
          />
          <Text allowFontScaling={false} style={styles.successText}>
            We’ll send an OTP to verify this number
          </Text>
        </>
      )}

      <Divider />

      {/* BUSINESS CATEGORY */}
      <Text allowFontScaling={false} style={styles.sectionTitle}>
        Business Category
      </Text>
      <Text
        style={{
          color: Colors.textDark,
          fontFamily: fontStyle.medium,
          marginTop: 0,
          marginBottom: 8,
        }}
      >
        For Example: Restaurants
      </Text>
      <CommonDropdown
        label="Select Category"
        value={businessCategory}
        options={CATEGORY_OPTIONS}
        onSelect={(item) => setBusinessCategory(item)}
      />

      <Divider />

      <Text style={styles.sectionTitle}>Business Percentage</Text>

      {isRestaurantAndCatering ? (
        <>
          <View style={styles.percentageBox}>
            <Text style={styles.percentLabel}>Restaurant Contribution</Text>

            <CommonDropdown
              label="Restaurant Revenue %"
              value={restaurantPercentage}
              options={PERCENTAGE_OPTIONS}
              onSelect={setRestaurantPercentage}
            />
          </View>

          <View style={styles.percentageBox}>
            <Text style={styles.percentLabel}>Catering Contribution</Text>

            <CommonDropdown
              label="Catering Revenue %"
              value={cateringPercentage}
              options={PERCENTAGE_OPTIONS}
              onSelect={setCateringPercentage}
            />
          </View>
        </>
      ) : (
        <View style={styles.percentageBox}>
          <Text style={styles.percentLabel}>{businessCategory?.label}</Text>

          <CommonDropdown
            label="Business Revenue %"
            value={businessPercentage}
            options={PERCENTAGE_OPTIONS}
            onSelect={setBusinessPercentage}
          />
        </View>
      )}

      <Divider />
      <Text allowFontScaling={false} style={styles.sectionTitle}>
        Food Type
      </Text>
      <View style={styles.vegToggleRow}>
        <Text style={styles.toggleLabel}>Pure Veg Only</Text>

        <ToggleButton
          label={isVeg ? "Yes" : "No"}
          value={isVeg}
          onChange={(value) => setIsVeg(value)}
        />
      </View>
      {!isVeg && (
        <Text
          style={{
            color: Colors.brandRed,
            fontSize: Typography.tiny,
            fontStyle: "italic",
          }}
        >
          Now your outlet serves VEG, NON-VEG Both
        </Text>
      )}

      {/* WORKING DAYS */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 4,
          marginTop: 8,
        }}
      >
        <Text allowFontScaling={false} style={styles.sectionTitle}>
          Working Days
        </Text>
        <ToggleButton
          label="Select All"
          value={workingDays.length === ALL_DAYS.length}
          onChange={(value) => setWorkingDays(value ? ALL_DAYS : [])}
        />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {ALL_DAYS.map((day) => (
          <View key={day} style={{ width: "50%" }}>
            <SelectionItem
              type="checkbox"
              label={day}
              selected={workingDays.includes(day)}
              onPress={() => toggleDay(day)}
            />
          </View>
        ))}
      </View>

      <Divider />

      {/* TIMING */}
      <Text allowFontScaling={false} style={styles.sectionTitle}>
        Outlet Timing
      </Text>

      <View style={styles.row}>
        <View style={{ flex: 1, marginRight: 8 }}>
          <TimeInput
            label="Opening Time"
            value={openingTime}
            onChange={(t) => {
              setOpeningTime(t);
              if (timeError) setTimeError(null);
            }}
          />
        </View>
        <View style={{ flex: 1, marginRight: 8 }}>
          <TimeInput
            label="Closing Time"
            value={closingTime}
            onChange={(t) => {
              setClosingTime(t);
              if (timeError) setTimeError(null);
            }}
          />
        </View>
      </View>
      {timeError && (
        <Text
          style={{
            color: Colors.brandRed,
            fontSize: Typography.small,
            marginBottom: 10,
          }}
        >
          {timeError}
        </Text>
      )}

      <AddressPickerModal
        visible={showAddressModal}
        onClose={() => setShowAddressModal(false)}
      />
      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        onPress={() => handleSave()}
      />
      <RestaurantAddressModal
        visible={open}
        onClose={() => setOpen(false)}
        onSave={(data: any) => {
          setMediaData(data);
        }}
      />
    </ScrollView>
  );
};

export default BusinessInfoForm;

const styles = StyleSheet.create({
  container: {
    padding: 4,
  },
  sectionTitle: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginTop: 6,
    marginBottom: 0,
  },
  helperText: {
    fontSize: Typography.small,
    color: Colors.gray600,
    marginBottom: 12,
  },
  successText: {
    fontSize: Typography.small,
    color: Colors.primary,
    textAlign: "center",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  vegToggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  percentageBox: {
    marginBottom: 16,
  },

  percentLabel: {
    fontSize: 13,
    color: Colors.gray600,
    marginBottom: 6,
    fontFamily: fontStyle.medium,
  },
  toggleLabel: {
    fontSize: Typography.small,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },
});
