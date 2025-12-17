// app/home_buyer.tsx
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getKebunPembeli } from "../api";

const { width } = Dimensions.get("window");

type Kebun = {
  id: number | string;
  name?: string;
  nama?: string;
  nama_kebun?: string;
  description?: string;
  deskripsi?: string;
  image_url?: string;
  foto?: string;
  gambar?: string;
};

function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [userName, setUserName] = useState<string>("Pembeli");
  const [kebunList, setKebunList] = useState<Kebun[]>([]);

  useEffect(() => {
    const init = async () => {
      const userStr = await AsyncStorage.getItem("user");

      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserName(user.name || user.nama || "Pembeli");
        } catch {}
      }

      try {
        const res = await getKebunPembeli();
        const data = res.data?.data || res.data || [];
        setKebunList(data);
      } catch (err) {
        console.log("Error fetch kebun pembeli:", err);
      }
    };

    init();
  }, []);

  const getNamaKebun = (item: Kebun) =>
    item.nama_kebun || item.nama || item.name || "Kebun";

  const getDeskripsiKebun = (item: Kebun) =>
    item.deskripsi || item.description || "Kebun alpukat dengan perawatan optimal.";

  const getGambarKebun = (item: Kebun) =>
    item.image_url ||
    item.foto ||
    item.gambar ||
    "https://images.unsplash.com/photo-1667809938371-a29e3caac747?q=80&w=600&auto=format&fit=crop";

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
      {/* ===== Header Hijau ===== */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingVertical: 45,
          paddingHorizontal: width * 0.05,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1537511446984-935f663eb1f4?q=80&w=300&auto=format&fit=crop",
            }}
            style={{
              width: 70,
              height: 70,
              borderRadius: 35,
              marginRight: 15,
              borderWidth: 3,
              borderColor: "#FFF",
            }}
          />
          <View>
            <Text
              style={{ color: "#FFF", fontSize: 20, fontWeight: "bold" }}
              numberOfLines={1}
            >
              {userName}
            </Text>
            <Text style={{ color: "#FFF", fontSize: 14 }}>
              +62 8xx-xxxx-xxxx
            </Text>
          </View>
        </View>

        <Text
          style={{
            color: "#FFF",
            fontSize: 22,
            fontWeight: "bold",
            marginTop: 15,
          }}
        >
          Selamat Datang {userName}!
        </Text>
      </View>

      {/* ===== Kontainer Putih dengan Daftar Kebun ===== */}
      <ScrollView
        style={{
          flex: 1,
          backgroundColor: "#FFF",
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          marginTop: -22,
          paddingHorizontal: 20,
          paddingTop: 20,
        }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        {kebunList.map((item, index) => (
          <View
            key={String(item.id ?? index)}
            style={{
              flexDirection: "row",
              backgroundColor: "#FFFFFF",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
              shadowColor: "#000",
              shadowOpacity: 0.3,
              shadowOffset: { width: 0, height: 3 },
              shadowRadius: 3.8,
              elevation: 3,
            }}
          >
            {/* Foto */}
            <Image
              source={{ uri: getGambarKebun(item) }}
              resizeMode="cover"
              style={{ width: 75, height: 100, borderRadius: 6, marginRight: 15 }}
            />

            {/* Deskripsi */}
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text
                style={{ fontSize: 15, fontWeight: "bold", color: "#7DAB00" }}
              >
                {getNamaKebun(item)}
              </Text>
              <Text
                style={{ fontSize: 13, color: "#555", marginTop: 5 }}
                numberOfLines={3}
              >
                {getDeskripsiKebun(item)}
              </Text>
            </View>

            {/* Tombol Aksi -> buka keranjang/list tanaman */}
            <View style={{ justifyContent: "center", alignItems: "flex-end" }}>
              <TouchableOpacity
                style={{
                  backgroundColor: "#7DAB00",
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={() =>
                  router.push({
                    pathname: "/keranjang_buyer",
                    params: { kebunId: String(item.id) },
                  })
                }
              >
                <Image
                  source={{
                    uri: "https://img.icons8.com/?size=100&id=85504&format=png&color=FFFFFF",
                  }}
                  style={{ width: 20, height: 20 }}
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* ===== Navbar Bawah ===== */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
          justifyContent: "space-around",
          alignItems: "center",
          paddingVertical: 8,
          paddingBottom: insets.bottom + 6,
          borderTopWidth: 1,
          borderTopColor: "#DDD",
          backgroundColor: "#FFFFFF",
        }}
      >
        <TouchableOpacity
          style={{
            alignItems: "center",
            borderTopWidth: 2,
            borderTopColor: "#7DAB00",
            paddingTop: 8,
            marginTop: -8,
          }}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=86527&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/keranjang_buyer")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=15893&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Keranjang
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/profile_buyer")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=85147&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function BlankScreen() {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
}
