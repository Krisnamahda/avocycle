// app/register_pembeli.tsx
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
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { registerPembeli } from "../auth";

const { width } = Dimensions.get("window");

function RegisterPembeliContent() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword || !phone) {
      Alert.alert("Error", "Semua field harus diisi");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Password dan konfirmasi password tidak sama");
      return;
    }

    try {
      console.log("Mengirim request register ke pembeli/register:", {
        name,
        email,
        password,
        phone_number: phone,
      });

      const res = await registerPembeli({
        name,
        email,
        password,
        phone_number: phone,
      });

      console.log("Response register pembeli:", res);

      const message =
        res?.message ||
        res?.data?.message ||
        "Kode OTP telah dikirim ke email kamu";

      Alert.alert("Berhasil", message, [
        {
          text: "OK",
          onPress: () =>
            router.push({
              pathname: "/otp",
              params: { email },
            }),
        },
      ]);
    } catch (error: any) {
      console.log("Register pembeli error:", error.response || error.message);
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        (typeof error?.response?.data === "string"
          ? error.response.data
          : null);

      Alert.alert("Error", backendMessage || "Gagal mendaftar");
    }
  };

  return (
    <SafeAreaProvider
      style={{
        flex: 1,
        backgroundColor: "#FFFFFF",
      }}
    >
      <ScrollView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        {/* Header */}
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
            Registrasi pembeli
          </Text>
        </View>

        {/* Name Input */}
        <TextInput
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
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

        {/* Email Input */}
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

        {/* Password */}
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
            secureTextEntry={!showPassword}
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
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Image
              source={{
                uri: showPassword
                  ? "https://img.icons8.com/?size=100&id=30M9wv1iFkcH&format=png&color=0000007A"
                  : "https://img.icons8.com/?size=100&id=83187&format=png&color=0000007A",
              }}
              resizeMode="contain"
              style={{ width: 20, height: 20 }}
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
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
            placeholder="Confirm Password"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            style={{
              flex: 1,
              color: "#000",
              fontSize: 16,
              paddingVertical: 15,
              paddingLeft: 13,
            }}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Image
              source={{
                uri: showConfirmPassword
                  ? "https://img.icons8.com/?size=100&id=30M9wv1iFkcH&format=png&color=0000007A"
                  : "https://img.icons8.com/?size=100&id=83187&format=png&color=0000007A",
              }}
              resizeMode="contain"
              style={{ width: 20, height: 20 }}
            />
          </TouchableOpacity>
        </View>

        {/* Phone Number */}
        <TextInput
          placeholder="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={{
            color: "#000",
            fontSize: 16,
            marginBottom: 30,
            marginHorizontal: width * 0.1,
            backgroundColor: "#FFF",
            borderColor: "#000",
            borderRadius: 5,
            borderWidth: 1,
            paddingVertical: 15,
            paddingLeft: 13,
          }}
        />

        {/* Register Button */}
        <TouchableOpacity
          style={{
            alignItems: "center",
            backgroundColor: "#7DAB00",
            borderRadius: 10,
            paddingVertical: 15,
            marginBottom: 50,
            marginHorizontal: width * 0.1,
            elevation: 4,
          }}
          onPress={handleRegister}
        >
          <Text style={{ color: "#FFF", fontSize: 24, fontWeight: "bold" }}>
            Register
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaProvider>
  );
}

export default function RegisterPembeliScreen() {
  return <RegisterPembeliContent />;
}
