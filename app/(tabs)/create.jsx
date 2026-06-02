import { View, Text, KeyboardAvoidingView, ScrollView, Platform, TextInput, TouchableOpacity, Image, Alert } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useState } from "react"
import { StyleSheet } from 'react-native'
import COLORS from "../../constants/color.js"
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { router } from 'expo-router'
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../../constants/api";

export default function create() {
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState(null);
  const [rating, setRating] = useState(3);
  const [loading, setLoading] = useState(false);
  const [imageBase64,setImageBase64] = useState(null);

  const handleSubmit = async() => {
    if( !title || !caption || !image || !rating ){
      Alert.alert("Please All Fields Are Required");
      return;
    }

    try {
      setLoading(true);

      const uriParts = image.split(".");
      const fileType = uriParts[uriParts.length - 1];

      const imageType = fileType ? `image/${fileType.toLowerCase()}` : "image/jpeg";

      const imageDataUrl = `data:${imageType};base64,${imageBase64}`;

      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/books`,{
        method: "POST",
        headers:{
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          caption,
          rating: rating.toString(),
          image: imageDataUrl,
        }),
      })

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error(`Failed to parse JSON response from ${response.url}. Status: ${response.status}. Response text:`, responseText);
        throw new Error("Server returned an invalid response. Please check if the backend server is running and accessible.");
      }

      if(!response.ok) throw new Error(data.message || "Something Went Wrong");

      Alert.alert("Success","Your Book Recommandation Has Been Posted");

      setTitle("");
      setCaption("");
      setImage("");
      setRating(3);
      setLoading(false);
      router.push("/");

    } catch (error) {
      console.log("Create Fetch Error for URL:", `${API_BASE_URL}/api/books`, error);
      Alert.alert("Error", `Network request failed to connect to ${API_BASE_URL}. Please ensure your backend server is running and accessible.`);
      setLoading(false);
    }
  }

  const renderRatingPicker = () => {
    const stars = [];

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => setRating(i)}
          style={styles.starButton}
        >
          <Ionicons
            name={i <= rating ? "star" : "star-outline"}
            size={32}
            color={i <= rating ? "#FFD700" : COLORS.textSecondary}
          />
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.ratingContainer}>
        {stars}
      </View>
    );
  };

  const pickImage = async () => {
    try {

      if (Platform.OS !== "web") {

        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== "granted") {
          Alert.alert("Permission Is Denied");
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
        base64: true,
      });

      if (!result.canceled) {

        console.log(result);

        setImage(result.assets[0].uri);

        if(result.assets[0].base64){
          setImageBase64(result.assets[0].base64);
        }else{
          const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri,{
            encoding: FileSystem.EncodingType.Base64
          });
          setImageBase64(base64);


        }
      }

    } catch (error) {

      console.log(error);
    }
  }
  

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container} style={styles.scrollViewStyle}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Book Recommandation</Text>
            <Text style={styles.subtitle}>Share Your Favorite Reads With Others</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Book Title</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="book-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder='Enter Book Title'
                  placeholderTextColor={COLORS.placeholderText}
                  value={title}
                  onChangeText={setTitle}/>
              </View>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Your Rating</Text>

            {renderRatingPicker()}

            <Text style={styles.ratingText}>
              {rating ? `${rating} / 5 Stars` : "Select Rating"}
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Book Image</Text>
            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>

              {image ? (
                <Image source={{ uri: image }} style={styles.previewImage} />
              ) : (

                <View style={styles.placeholderContainer}>
                  <Ionicons name="image-sharp" size={20} color={COLORS.textSecondary}>
                    <Text style={styles.placeholderText}>
                      Tap To Select Image
                    </Text>
                  </Ionicons>
                </View>
              )}
            </TouchableOpacity>

          </View>



          <View style={styles.formGroup}>
            <Text style={styles.label}>Caption</Text>

            <View style={styles.captionContainer}>
              <TextInput
                style={styles.captionInput}
                placeholder="Write review or thoughts about the book..."
                placeholderTextColor={COLORS.placeholderText}
                value={caption}
                onChangeText={setCaption}
                multiline
                textAlignVertical="top"
                numberOfLines={6}
              />
            </View>
          </View>

          <View>
            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text style={{ color: "white", fontSize: 20 }}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>

    </KeyboardAvoidingView>

  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    padding: 20,
    marginTop: 10,
  },
  scrollViewStyle: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 20,
    padding: 20,
    marginVertical: 16,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  form: {
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  captionInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 120,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 48,
    color: COLORS.textDark,
  },
  textArea: {
    backgroundColor: COLORS.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    height: 100,
    color: COLORS.textDark,
  },
  ratingContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 8,
  },
  starButton: {
    padding: 8,
  },
  imagePicker: {
    width: "100%",
    height: 200,
    backgroundColor: COLORS.inputBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  placeholderContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 50,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },
  buttonIcon: {
    marginRight: 8,
  },
},);