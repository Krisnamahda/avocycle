import { useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function RoleScreen() {
  const router = useRouter();

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: "#7DAB00" }}>
      <ImageBackground
        source={require("../assets/images/avocado.png")}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 50 }}
          style={{ flex: 1, backgroundColor: "transparent" }}
        >
          {/* Header */}
          <View
            style={{
              alignItems: "center",
              paddingVertical: 100,
              marginBottom: 20,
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
                  right: 0,
                }}
              />
            </View>
          </View>

          {/* Container */}
          <View
            style={{
              marginTop: 90,
            }}
          >
            {/* Login as.. */}
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 24,
                fontWeight: "bold",
                textAlign: "center",
                marginBottom: 20,
              }}
            >
              Login as...
            </Text>

            {/* Farmer Button */}
            <TouchableOpacity
              style={{
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                borderRadius: 10,
                paddingVertical: 20,
                marginBottom: 20,
                marginHorizontal: width * 0.1,
                elevation: 4,
              }}
              onPress={() => router.push("/management")}
            >
              <Text
                style={{
                  color: "#7DAB00",
                  fontSize: 24,
                  fontWeight: "bold",
                }}
              >
                Farmer
              </Text>
            </TouchableOpacity>

            {/* Buyer Button */}
            <TouchableOpacity
              style={{
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                borderRadius: 10,
                paddingVertical: 20,
                marginBottom: 50,
                marginHorizontal: width * 0.1,
                elevation: 4,
              }}
              // ⬇️ INI YANG PENTING: langsung ke home_buyer, BUKAN login_pembeli
              onPress={() => router.push("/home_buyer")}
            >
              <Text
                style={{
                  color: "#7DAB00",
                  fontSize: 24,
                  fontWeight: "bold",
                }}
              >
                Buyer
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
}
