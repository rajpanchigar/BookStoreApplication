import Constants from "expo-constants";
import { Platform } from "react-native";

const getApiBaseUrl = () => {
  // SET THIS TO 'true' if you are testing on a physical device over Wi-Fi
  // SET THIS TO 'false' if you are testing on an Android Emulator, iOS Simulator, or Web
  const IS_PHYSICAL_DEVICE = false;

  if (__DEV__) {
    if (IS_PHYSICAL_DEVICE) {
      // Get host IP dynamically from Metro server URI
      const hostUri = Constants.expoConfig?.hostUri;
      if (hostUri) {
        const hostIp = hostUri.split(":")[0];
        return `http://${hostIp}:5000`;
      }
    }
    // High-reliability defaults for emulators and local simulators
    return Platform.OS === "android" ? "http://10.0.2.2:5000" : "http://localhost:5000";
  }
  // Production fallback
  return "http://192.168.1.6:5000";
};

export const API_BASE_URL = getApiBaseUrl();
