// app/keranjang_buyer.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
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
import { deleteCartItem, getCart } from "../api";

type CartItem = any; // bisa dipertegas kalau mau

function BlankContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ kebunId?: string }>();

  const [title, setTitle] = useState<string>("Keranjang");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<(string | number)[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const fetchCart = async () => {
    try {
      const res = await getCart();
      let data: CartItem[] = res.data?.data || res.data || [];

      // filter tanaman sehat (kalau BE sudah filter, blok ini bisa dihapus)
      data = data.filter((item) => {
        const t = item.tanaman || item;
        const status =
          t.status_kesehatan ||
          t.health_status ||
          t.status ||
          t.kesehatan ||
          "";
        return String(status).toLowerCase().includes("sehat");
      });

      // filter per kebun kalau ada kebunId di params
      if (params.kebunId) {
        data = data.filter((item) => {
          const kebunId =
            item.kebun_id ||
            item.kebunId ||
            item.kebun?.id ||
            item.tanaman?.kebun_id;
          return String(kebunId) === String(params.kebunId);
        });
      }

      setCartItems(data);

      if (data.length > 0) {
        const first = data[0];
        const kebunName =
          first.kebun_nama ||
          first.kebun_name ||
          first.kebun?.nama ||
          first.kebun?.name ||
          "Keranjang";
        setTitle(kebunName);
      } else {
        setTitle("Keranjang");
      }
    } catch (err) {
      console.log("Fetch cart error:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const toggleItem = (id: string | number) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter((item) => item !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const selectAll = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(
        cartItems.map(
          (item) => item.id || item.cart_id || item.tanaman_id || item.kode
        )
      );
    }
  };

  const deleteSelected = async () => {
    try {
      if (selectedItems.length === 0) return;

      // SESUAIKAN dengan BE (mis. { tanaman_ids } / { cart_ids } dll)
      await deleteCartItem({ tanaman_ids: selectedItems });

      setShowDeleteMode(false);
      setSelectedItems([]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);

      fetchCart();
    } catch (err) {
      console.log("Delete cart error:", err);
    }
  };

  const getTanamanData = (item: CartItem) => item.tanaman || item;

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
      {/* ===== Bar Atas ===== */}
      <View
        style={{
          backgroundColor: "#7DAB00",
          paddingHorizontal: 15,
          paddingTop: insets.top + 10,
          paddingBottom: 15,
        }}
      >
        <Text style={{ color: "#FFF", fontSize: 22, fontWeight: "bold" }}>
          {title}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 20, paddingBottom: 150 }}
      >
        {/* Tombol Hapus */}
        <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
          <TouchableOpacity
            onPress={() => setShowDeleteMode(!showDeleteMode)}
            style={{
              backgroundColor: "#E0E0E0",
              paddingHorizontal: 15,
              paddingVertical: 6,
              borderRadius: 6,
              alignSelf: "flex-end",
            }}
          >
            <Text style={{ fontWeight: "bold", color: "#333" }}>Hapus</Text>
          </TouchableOpacity>
        </View>

        {cartItems.map((item, index) => {
          const t = getTanamanData(item);
          const id =
            item.id || item.cart_id || t.id || t.tanaman_id || index;
          const kode =
            t.kode_pohon || t.kode || t.code || t.label || `P${index + 1}`;
          const jenis = t.jenis || t.jenis_tanaman || "Alpukat";
          const usia = t.usia || t.usia_bulan || t.age || 0;
          const fase = t.fase || t.fase_pertumbuhan || "Fase 1";
          const tglTanam =
            t.tanggal_tanam ||
            t.tanggal_tanam_str ||
            t.planting_date ||
            "-";
          const estimasiPanen =
            t.estimasi_panen ||
            t.estimate_harvest ||
            t.tanggal_panen ||
            "-";
          const gambar =
            t.image_url ||
            t.foto ||
            "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/NHYhiF9baz/zab148s1_expires_30_days.png";

          return (
            <View
              key={String(id)}
              style={{
                flexDirection: "row",
                backgroundColor: "#FFFFFF",
                borderRadius: 10,
                padding: 15,
                marginHorizontal: 16,
                marginBottom: 15,
                shadowColor: "#00000040",
                shadowOpacity: 0.2,
                shadowOffset: { width: 0, height: 3 },
                shadowRadius: 3,
                elevation: 3,
                alignItems: "center",
              }}
            >
              {/* Checkbox */}
              {showDeleteMode && (
                <TouchableOpacity
                  onPress={() => toggleItem(id)}
                  style={{
                    width: 24,
                    height: 24,
                    borderWidth: 1,
                    borderColor: "#7DAB00",
                    marginRight: 10,
                    backgroundColor: selectedItems.includes(id)
                      ? "#7DAB00"
                      : "#FFF",
                    borderRadius: 4,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {selectedItems.includes(id) && (
                    <Text
                      style={{
                        color: "#FFF",
                        fontWeight: "bold",
                        fontSize: 16,
                      }}
                    >
                      ✓
                    </Text>
                  )}
                </TouchableOpacity>
              )}

              <Image
                source={{ uri: gambar }}
                resizeMode="cover"
                style={{
                  width: 75,
                  height: 100,
                  borderRadius: 6,
                  marginRight: 15,
                }}
              />

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "bold",
                    color: "#7dab00ff",
                  }}
                >
                  {kode}
                </Text>
                <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                  Type: {jenis}
                </Text>
                <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                  Age: {usia} bulan
                </Text>
                <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                  Planting Date: {tglTanam}
                </Text>
                <Text style={{ fontSize: 13, color: "#555", marginTop: 2 }}>
                  Harvest Estimate: {estimasiPanen}
                </Text>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "#7DAB00",
                    borderRadius: 6,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    marginTop: 8,
                    alignSelf: "flex-start",
                  }}
                >
                  <Text
                    style={{
                      color: "#7DAB00",
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {fase}
                  </Text>
                </View>
              </View>

              {!showDeleteMode && (
                <TouchableOpacity
                  style={{
                    backgroundColor: "#7DAB00",
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    marginLeft: 10,
                  }}
                  onPress={() =>
                    router.push({
                      pathname: "/detail_buyer",
                      params: { tanamanId: String(t.id || id) },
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
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Pop-up delete mode */}
      {showDeleteMode && (
        <View
          style={{
            position: "absolute",
            bottom: insets.bottom + 80,
            left: 16,
            right: 16,
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            elevation: 5,
          }}
        >
          <TouchableOpacity onPress={selectAll}>
            <Text style={{ color: "#7DAB00", fontWeight: "bold" }}>
              {selectedItems.length === cartItems.length
                ? "Deselect All"
                : "Select All"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={deleteSelected}>
            <Text style={{ color: "#7DAB00", fontWeight: "bold" }}>
              {selectedItems.length} Delete
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pop-up Success */}
      {showSuccess && (
        <View
          style={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: [{ translateX: -110 }],
            backgroundColor: "#FFF",
            borderRadius: 12,
            padding: 25,
            alignItems: "center",
            width: 220,
            elevation: 5,
          }}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=36872&format=png&color=7DAB00",
            }}
            style={{ width: 50, height: 50, marginBottom: 12 }}
          />
          <Text
            style={{
              fontSize: 13,
              color: "#555",
              marginTop: 4,
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            Pohon berhasil dihapus
          </Text>
        </View>
      )}

      {/* Navbar bawah */}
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
          onPress={() => router.push("/home_buyer")}
          style={{ alignItems: "center" }}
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
              uri: "https://img.icons8.com/?size=100&id=15893&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Keranjang
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/profile_buyer")}
          style={{ alignItems: "center" }}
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
      <BlankContent />
    </SafeAreaProvider>
  );
}
