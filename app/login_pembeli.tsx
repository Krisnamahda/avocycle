// app/login_pembeli.tsx
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  Linking,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { BASE_URL } from "../api";
import { loginPembeli } from "../auth";

const { width } = Dimensions.get("window");

function LoginPembeliContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secureText, setSecureText] = useState(true);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password harus diisi!");
      return;
    }

    try {
      const data = await loginPembeli(email, password);

      // backend: { status, message, data: { token, user } } atau { token, user, ... }
      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user;

      if (token) {
        await AsyncStorage.setItem("token", token);
        if (user) {
          await AsyncStorage.setItem("user", JSON.stringify(user));
        }

        Alert.alert("Berhasil", "Login pembeli berhasil!");
        // setelah login pembeli langsung ke home_buyer
        router.push("/home_buyer");
      } else {
        Alert.alert("Error", "Login berhasil, tapi token tidak ditemukan");
      }
    } catch (error: any) {
      console.log("Login pembeli error:", error.response || error.message);
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        (typeof error?.response?.data === "string"
          ? error.response.data
          : null);

      Alert.alert(
        "Error",
        backendMessage || "Tidak bisa terhubung ke server"
      );
    }
  };

  const handleGoogleLogin = () => {
    // endpoint Google OAuth untuk PEMBELI
    Linking.openURL(`${BASE_URL}/pembeli/auth/google`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* HEADER */}
        <View
          style={{
            alignItems: "center",
            backgroundColor: "#7DAB00",
            borderBottomRightRadius: 25,
            borderBottomLeftRadius: 25,
            paddingTop: insets.top + 80,
            paddingBottom: 80,
            paddingHorizontal: width * 0.1,
            marginBottom: 60,
          }}
        >
          <View
            style={{
              alignItems: "center",
              marginBottom: 20,
              position: "relative",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 36,
                fontWeight: "bold",
              }}
            >
              AVOCYCLE
            </Text>
            <Image
              source={require("../assets/images/plant.png")}
              resizeMode="contain"
              style={{
                width: 20,
                height: 20,
                position: "absolute",
                bottom: 35,
                right: "0%",
              }}
            />
          </View>
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "bold",
            }}
          >
            Log In Menu Pembeli
          </Text>
        </View>

        {/* EMAIL */}
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={{
            color: "#000",
            fontSize: 16,
            marginBottom: 20,
            marginHorizontal: width * 0.1,
            backgroundColor: "#FFF",
            borderColor: "#000",
            borderRadius: 5,
            borderWidth: 1,
            paddingVertical: 15,
            paddingLeft: 13,
          }}
        />

        {/* PASSWORD */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#FFF",
            borderColor: "#000",
            borderRadius: 5,
            borderWidth: 1,
            marginBottom: 20,
            marginHorizontal: width * 0.1,
            paddingRight: 10,
          }}
        >
          <TextInput
            placeholder="Password"
            secureTextEntry={secureText}
            value={password}
            onChangeText={setPassword}
            style={{
              flex: 1,
              color: "#000",
              fontSize: 16,
              paddingVertical: 15,
              paddingLeft: 13,
            }}
          />
          <TouchableOpacity onPress={() => setSecureText(!secureText)}>
            <Image
              source={{
                uri: secureText
                  ? "https://img.icons8.com/?size=100&id=83187&format=png&color=0000007A"
                  : "https://img.icons8.com/?size=100&id=30M9wv1iFkcH&format=png&color=0000007A",
              }}
              resizeMode="contain"
              style={{ width: 20, height: 20 }}
            />
          </TouchableOpacity>
        </View>

        {/* BUTTON LOGIN */}
        <TouchableOpacity
          style={{
            alignItems: "center",
            backgroundColor: "#7DAB00",
            borderRadius: 10,
            paddingVertical: 15,
            marginBottom: 17,
            marginHorizontal: width * 0.1,
            elevation: 4,
          }}
          onPress={handleLogin}
        >
          <Text
            style={{ color: "#FFF", fontSize: 24, fontWeight: "bold" }}
          >
            Login
          </Text>
        </TouchableOpacity>

        {/* FORGOT PASSWORD (dummy) */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert("Info", "Forgot Password pembeli (belum diimplementasi)")
          }
        >
          <Text
            style={{
              color: "#000",
              fontSize: 12,
              textAlign: "center",
              marginBottom: 17,
              textDecorationLine: "underline",
            }}
          >
            Forgot Password?
          </Text>
        </TouchableOpacity>

        {/* GARIS OR */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 20,
            marginHorizontal: width * 0.05,
          }}
        >
          <View style={{ flex: 1, height: 1, backgroundColor: "#000" }} />
          <Text
            style={{
              color: "#000",
              fontSize: 12,
              marginHorizontal: 6,
            }}
          >
            or
          </Text>
          <View style={{ flex: 1, height: 1, backgroundColor: "#000" }} />
        </View>

        {/* GOOGLE LOGIN */}
        <TouchableOpacity
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#FFF",
            borderColor: "#000",
            borderRadius: 10,
            borderWidth: 1,
            paddingVertical: 17,
            marginBottom: 20,
            marginHorizontal: width * 0.1,
            elevation: 4,
          }}
          onPress={handleGoogleLogin}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=17949&format=png&color=000000",
            }}
            resizeMode="contain"
            style={{ width: 23, height: 23, marginRight: 13 }}
          />
          <Text
            style={{
              color: "#7DAB00",
              fontSize: 16,
              fontWeight: "bold",
            }}
          >
            Login with Google
          </Text>
        </TouchableOpacity>

        {/* REGISTER PEMBELI */}
        <TouchableOpacity
          style={{
            alignItems: "center",
            backgroundColor: "#FFF",
            borderColor: "#000",
            borderRadius: 10,
            borderWidth: 1,
            paddingVertical: 15,
            marginBottom: 50,
            marginHorizontal: width * 0.1,
            elevation: 4,
          }}
          onPress={() => router.push("/register_pembeli")}
        >
          <Text
            style={{ color: "#7DAB00", fontSize: 24, fontWeight: "bold" }}
          >
            Register
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export default function LoginPembeliScreen() {
  return (
    <SafeAreaProvider>
      <LoginPembeliContent />
    </SafeAreaProvider>
  );
}
