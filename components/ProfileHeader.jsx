import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import { Image } from "expo-image";

import { SafeAreaView } from "react-native-safe-area-context";

import AsyncStorage from "@react-native-async-storage/async-storage";

import COLORS from "../constants/color";

export default function ProfileHeader() {

    const [token, setToken] = useState("");
    const [user, setUser] = useState(null);
    console.log(user);

    useEffect(() => {
        getData();
    }, []);

    const getData = async () => {
        try {

            const storedToken = await AsyncStorage.getItem("token");

            const storedUser = await AsyncStorage.getItem("user");
            console.log(storedUser);

            setToken(storedToken || "");

            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }

        } catch (error) {
            console.log(error);
        }
    };

    return (
        <SafeAreaView>
            <View style={styles.container}>


                <Image
                    source={{
                        uri:
                            user?.profileImage ||
                            "https://via.placeholder.com/100",
                    }}
                    style={styles.profileImage}
                    contentFit="cover"
                />

                <View>
                    <Text style={styles.heading}>
                        {user?.username || "No User Found"}
                    </Text>

                    <Text style={styles.text}>
                        {user?.email || "No User Found"}
                    </Text>

                    <Text style={styles.text}>
                        {user?.createdAt || "No User Found"}
                    </Text>

                </View>


            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: COLORS.cardBackground,
        borderRadius: 12,
        display: "flex",
        flexDirection: "row",
    },

    heading: {
        color: COLORS.textPrimary,
        fontSize: 20,
        marginBottom: 6,
        fontWeight: "600",
        marginLeft: 20,  
    },

    text:{
        color: COLORS.textSecondary,
        fontSize: 15,
        marginBottom: 6,
        fontWeight: "600",
        marginLeft: 20,
    },
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 45,
        backgroundColor: COLORS.border,
        margin: 10,
    },
});