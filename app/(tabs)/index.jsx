import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";

import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { formatPublishString } from "../../lib/utils";
import COLORS from "../../constants/color";
import { API_BASE_URL } from "../../constants/api";

export default function Index() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user,setUser] = useState(false);

  const fetchBooks = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (pageNum === 1) {
        setLoading(true);
      }

      const token = await AsyncStorage.getItem("token");
      const storedUser = await AsyncStorage.getItem("user");
      if(storedUser){
        setUser(JSON.parse(storedUser));
      }

      const response = await fetch(
        `${API_BASE_URL}/api/books`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      console.log("API Response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed To Load Books");
      }

      const booksData = Array.isArray(data.books)
        ? data.books
        : Array.isArray(data)
          ? data
          : [];

      if (refresh) {
        setBooks(booksData);
      } else {
        setBooks((prevBooks = []) => {
          const combined = [...prevBooks, ...booksData];

          // Remove duplicate books
          const uniqueBooks = combined.filter(
            (book, index, self) =>
              index === self.findIndex((b) => b._id === book._id)
          );

          return uniqueBooks;
        });
      }

      setHasMore(pageNum < (data.totalPages || 1));
      setPage(pageNum);
    } catch (error) {
      console.log("FETCH BOOK ERROR:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // ⭐ Rating Stars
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
  };

  // 📚 Render Book Item
  const renderItem = ({ item }) => {
    if (!item) return null;

    return (
      <View style={styles.bookCard}>
        {/* USER INFO */}
        <View style={styles.bookHeader}>
          <View style={styles.userInfo}>
            <Image
              source={
                user?.profileImage
                  ? { uri: user?.profileImage }
                  : require("../../assets/images/icon.png")
              }
              style={styles.avatar}
              contentFit="cover"
            />

            <Text style={styles.username}>
              {user?.username || "Unknown User"}
            </Text>
          </View>
        </View>

        {/* BOOK IMAGE */}
        <View style={styles.bookImageContainer}>
          <Image
            source={{
              uri:
                item?.image ||
                "https://via.placeholder.com/300x200",
            }}
            style={styles.bookImage}
            contentFit="cover"
          />
        </View>

        {/* BOOK DETAILS */}
        <View style={styles.bookDetails}>
          <Text style={styles.bookTitle}>
            {item?.title || "No Title"}
          </Text>

          {renderRatingStars(item?.rating)}

          <Text style={styles.caption}>
            {item?.caption || "No Caption"}
          </Text>
          <Text style={styles.caption}>
            {formatPublishString(item?.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  // ⏳ Loading
  if (loading && books.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={books}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item._id}-${index}`}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={() => fetchBooks(1, true)}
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
    paddingBottom: 80,
  },

  bookCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 16,
    marginBottom: 20,
    padding: 16,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  bookHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: COLORS.border,
  },

  username: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },

  bookImageContainer: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    backgroundColor: COLORS.border,
  },

  bookImage: {
    width: "100%",
    height: "100%",
  },

  bookDetails: {
    paddingTop: 4,
  },

  bookTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  caption: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
  },
});