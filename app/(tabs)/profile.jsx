import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import COLORS from "../../constants/color";
import { API_BASE_URL } from "../../constants/api";
import ProfileHeader from "../../components/ProfileHeader";
import { Ionicons } from "@expo/vector-icons";
import { formatPublishString } from "../../lib/utils";
import LogOutButton from "../../components/LogOutButton"; 

export default function Profile() {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/api/books/user`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      console.log("PROFILE DATA:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch books");
      }

      setBooks(data.books || []);
    } catch (error) {
      console.log("PROFILE ERROR:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };


  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteBooks = async (bookId) => {
    try {

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/api/books/${bookId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }

      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Book Not Found");

      setBooks(books.filter((book) => book._id !== bookId));
      Alert.alert("Book Delete Successfully");


    } catch (error) {
      console.log(error);

    }



  }

  const confirmDelete = (bookId) => {
    Alert.alert(
      "Delete Book",
      "Are you sure you want to delete this book?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => handleDeleteBooks(bookId),
        },
      ]
    );

  }


  const renderRatingStars = (rating = 0) => {
    const stars = [];

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
          style={{ marginRight: 2 }}
        />
      );
    }
    return (
      <View style={styles.ratingContainer}>
        {stars}
      </View>
    );
  }
  const renderItem = ({ item }) => {

    console.log(item);
    return (
      <View style={styles.bookCard}>
        <Image
          source={{
            uri:
              item?.image ||
              "https://via.placeholder.com/100x150",
          }}
          style={styles.bookImage}
          contentFit="cover"
        />

        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle}>
            {item?.title || "No Title"}
          </Text>

          <View style={styles.ratingContainer}>
            {renderRatingStars(item?.rating)}
          </View>

          <Text style={styles.bookCaption}>
            {item?.caption || "No Caption"}
          </Text>

          <Text style={styles.date}>
            {formatPublishString(item?.createdAt) || "Date"}

          </Text>
        </View>

        <TouchableOpacity style={styles.deleteButton}>
          <Ionicons
            name="trash-outline"
            size={20}
            color={"green"}
            onPress={() => confirmDelete(item._id)}>

          </Ionicons>

        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </SafeAreaView>
    );


  }




  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={books}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={() => fetchData(true)}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <ProfileHeader />
            <LogOutButton/>



            <Text style={styles.booksTitle}>
              My Books ({books.length})
            </Text>
          </>
        }
        contentContainerStyle={styles.listContainer}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },

  booksTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 20,
    marginBottom: 16,
  },

  bookCard: {
    flexDirection: "row",
    backgroundColor: COLORS.cardBackground,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  bookImage: {
    width: 80,
    height: 110,
    borderRadius: 10,
    marginRight: 12,
    backgroundColor: COLORS.border,
  },

  bookInfo: {
    flex: 1,
    justifyContent: "center",
  },

  bookTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 6,
  },

  bookCaption: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
    marginTop: 5,
  },
  ratingContainer: {
    flexDirection: "row",
    justifyContent: "left",
    alignItems: "center",
    backgroundColor: COLORS.inputBackground,
  },
  date: {
    marginTop: 10,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  deleteButton: {
    marginTop: 50,
    marginLeft: 50,
    alignItems: "center"

  }
});