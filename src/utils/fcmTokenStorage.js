import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "FCM_DEVICE_TOKEN";

export const saveToken = async (token) => {
  await AsyncStorage.setItem(KEY, token);
};

export const getToken = async () => {
  return await AsyncStorage.getItem(KEY);
};

export const removeToken = async () => {
  await AsyncStorage.removeItem(KEY);
};
