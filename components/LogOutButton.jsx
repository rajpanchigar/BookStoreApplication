import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";

import React from "react";
import styles from "../assets/styles/profile.styles.js";
import COLORS from "../constants/color";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function LogOutButton() {

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");

      Alert.alert(
        "Logout",
        "Logout Successfully"
      );

    } catch (error) {
      console.log(error);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      "Logout",
      "Are You Sure To Log Out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: handleLogout,
        },
      ]
    );
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={confirmLogout}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color={COLORS.white}
        />

        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
}