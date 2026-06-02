import { View, Text, Platform,Image, TextInput, TouchableOpacity } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StyleSheet } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { KeyboardAvoidingView } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../../constants/api";
export default function login() {

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );

    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error(`Failed to parse JSON response from ${response.url}. Status: ${response.status}. Response text:`, responseText);
      alert("Server returned an invalid response. Please make sure the backend server is running and accessible.");
      return;
    }

    if (!response.ok) {
      alert(data.message || "Login failed");
      return;
    }

    await AsyncStorage.setItem("token", data.token);

    await AsyncStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    alert("Login Successful");

    router.push("/");
  } catch (error) {
    console.log("Login Fetch Error for URL:", `${API_BASE_URL}/api/auth/login`, error);
    alert(`Network request failed to connect to ${API_BASE_URL}. Please ensure your backend server is running and accessible.`);
  }
};
  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.container}>

          {/* Top Illustration */}
          <View style={styles.topIllustration}>
            <Image
              source={require("../../assets/images/Reading glasses-bro.png")}
              style={styles.image}
              resizeMode="contain"
            />
          </View>

          {/* Card */}
          <View style={styles.card}>
                    
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="mail-sharp"
                  size={20}
                  color="#4CAF50"
                  style={styles.inputIcon}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter Your Email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            
            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed-sharp"
                  size={20}
                  color="#4CAF50"
                  style={styles.inputIcon}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter Your Password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={
                      showPassword
                        ? "eye-outline"
                        : "eye-off-outline"
                    }
                    size={22}
                    color="#4CAF50"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
            >
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>

            {/* Sign Up */}
            <View style={styles.newUser}>
              <Text style={styles.newUserText}>
                Don't Have Account ?{" "}
                <Text style={styles.signup} onPress={() => router.push("/auth/signup")}>Sign Up</Text>
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#E8F5E9",
  },

  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
  },

  topIllustration: {
    alignItems: "center",
    marginBottom: 10,
  },

  image: {
    height: 260,
    width: 260,
  },

  card: {
    width: "100%",
    maxWidth: 350,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 25,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1B5E20",
    marginBottom: 8,
  },

  inputContainer: {
    position: "relative",
    justifyContent: "center",
  },

  input: {
    height: 52,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingLeft: 45,
    paddingRight: 45,
    fontSize: 16,
    color: "#000",
    borderWidth: 1,
    borderColor: "#A5D6A7",
  },

  inputIcon: {
    position: "absolute",
    left: 15,
    top: 16,
    zIndex: 1,
  },

  eyeIcon: {
    position: "absolute",
    right: 15,
    top: 15,
  },

  button: {
    height: 52,
    backgroundColor: "#4CAF50",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    elevation: 4,
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  newUser: {
    marginTop: 25,
    alignItems: "center",
  },

  newUserText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#43A047",
  },

  signup: {
    color: "#1B5E20",
    fontWeight: "bold",
  },

  keyboardContainer: {
    flex: 1,
    backgroundColor: "#E8F5E9",
  },
});
