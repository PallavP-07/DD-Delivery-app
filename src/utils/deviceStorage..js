import AsyncStorage from "@react-native-async-storage/async-storage";

const generateDeviceId = () => {
  return "dev-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
};

export const getDeviceId = async () => {
  let deviceId = await AsyncStorage.getItem("device_id");

  if (!deviceId) {
    deviceId = generateDeviceId();
    await AsyncStorage.setItem("device_id", deviceId);
  }

  return deviceId;
};
