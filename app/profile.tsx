import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get("window");

// ================== KONFIG API ==================
const API_BASE_URL = "http://103.197.188.142:8090";
const PROFILE_ENDPOINT = "/profile";
// =================================================

const DEFAULT_PROFILE_IMAGE =
  "https://plus.unsplash.com/premium_photo-1686269460458-d54b75d68fbf?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const DEFAULT_GARDEN_IMAGE =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb";

// Helper ambil token dari AsyncStorage
const getAuthToken = async (): Promise<string | null> => {
  try {
    const token =
      (await AsyncStorage.getItem("token")) ||
      (await AsyncStorage.getItem("authToken"));
    if (token) {
      console.log("[getAuthToken] found token in key: token");
    } else {
      console.log("[getAuthToken] token not found");
    }
    return token;
  } catch (e) {
    console.log("[getAuthToken] Gagal ambil token:", e);
    return null;
  }
};

function ProfileContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [profileData, setProfileData] = useState({
    name: "Kebun Avocycle",
    email: "kebun@avocycle.com",
    phone: "+62 812-3456-7890",
    description:
      "Kebun alpukat organik yang terletak di daerah pegunungan dengan udara sejuk dan tanah yang subur",
    altitude: "350",
    profileImage: DEFAULT_PROFILE_IMAGE,
    gardenImage: DEFAULT_GARDEN_IMAGE,
  });

  const [tempProfileData, setTempProfileData] = useState({ ...profileData });
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profileImage, setProfileImage] = useState(DEFAULT_PROFILE_IMAGE);
  const [gardenImage, setGardenImage] = useState(DEFAULT_GARDEN_IMAGE);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<"logout" | "delete" | "">("");

  // ========= LOAD DATA DARI API + ASYNCSTORAGE SAAT AWAL =========
  useEffect(() => {
    const loadProfile = async () => {
      // 0. fallback default
      const fallbackInitial = {
        name: "Kebun Avocycle",
        email: "kebun@avocycle.com",
        phone: "+62 812-3456-7890",
        description:
          "Kebun alpukat organik yang terletak di daerah pegunungan dengan udara sejuk dan tanah yang subur",
        altitude: "350",
        profileImage: DEFAULT_PROFILE_IMAGE,
        gardenImage: DEFAULT_GARDEN_IMAGE,
      };

      // --- 0.5. Coba baca profile yang pernah disimpan di device ---
      let storedProfile: any = null;
      try {
        const storedProfileStr = await AsyncStorage.getItem("profile");
        if (storedProfileStr) {
          storedProfile = JSON.parse(storedProfileStr);
          console.log("[Profile] Ada profile tersimpan di AsyncStorage:", storedProfile);
        }
      } catch (e) {
        console.log("[Profile] Gagal parse profile dari storage:", e);
      }

      // 1. Coba ambil dari API
      try {
        const token = await getAuthToken();
        if (token) {
          console.log("[Profile] Memanggil GET", PROFILE_ENDPOINT);
          const res = await fetch(`${API_BASE_URL}${PROFILE_ENDPOINT}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          if (res.ok) {
            const json = await res.json();
            console.log("[Profile] Response GET profile dari API:", json);

            // Dok BE: { data: { ...user } }
            const apiData =
              json?.data || json?.user || json?.profile || json || {};

            // MERGE: ambil name & phone dari API,
            // tapi description, altitude, foto dari profile yang tersimpan kalau ada.
            const initialFromApi = {
              name:
                apiData.name ||
                apiData.full_name ||
                storedProfile?.name ||
                fallbackInitial.name,
              email:
                apiData.email ||
                storedProfile?.email ||
                fallbackInitial.email,
              phone:
                apiData.phone_number ||
                apiData.phone ||
                apiData.no_hp ||
                storedProfile?.phone ||
                fallbackInitial.phone,
              description:
                storedProfile?.description ||
                apiData.deskripsi ||
                apiData.description ||
                fallbackInitial.description,
              altitude: (
                storedProfile?.altitude ??
                apiData.mdpl ??
                apiData.altitude ??
                apiData.elevation ??
                Number(fallbackInitial.altitude)
              ).toString(),
              profileImage:
                storedProfile?.profileImage ||
                apiData.foto_profile ||
                apiData.profile_photo ||
                apiData.profileImage ||
                DEFAULT_PROFILE_IMAGE,
              gardenImage:
                storedProfile?.gardenImage ||
                apiData.foto_kebun ||
                apiData.garden_photo ||
                apiData.gardenImage ||
                DEFAULT_GARDEN_IMAGE,
            };

            setProfileData(initialFromApi);
            setTempProfileData(initialFromApi);
            setProfileImage(initialFromApi.profileImage);
            setGardenImage(initialFromApi.gardenImage);

            // Simpan gabungan ini ke AsyncStorage (supaya persist baru)
            await AsyncStorage.setItem(
              "profile",
              JSON.stringify(initialFromApi)
            );
            return;
          } else {
            console.log(
              "[Profile] Gagal GET profile dari API, status:",
              res.status
            );
          }
        }
      } catch (e) {
        console.log("[Profile] Error GET profile dari API:", e);
      }

      // 2. Kalau API gagal / tidak ada, pakai profile yang tersimpan di storage
      if (storedProfile) {
        const merged = {
          name: storedProfile.name ?? fallbackInitial.name,
          email: storedProfile.email ?? fallbackInitial.email,
          phone: storedProfile.phone ?? fallbackInitial.phone,
          description:
            storedProfile.description ?? fallbackInitial.description,
          altitude: (storedProfile.altitude ?? fallbackInitial.altitude).toString(),
          profileImage:
            storedProfile.profileImage ?? fallbackInitial.profileImage,
          gardenImage:
            storedProfile.gardenImage ?? fallbackInitial.gardenImage,
        };

        setProfileData(merged);
        setTempProfileData(merged);
        setProfileImage(merged.profileImage);
        setGardenImage(merged.gardenImage);
        return;
      }

      // 3. Kalau belum ada, coba ambil dari user yang disimpan waktu login
      try {
        const storedUserStr = await AsyncStorage.getItem("user");
        if (storedUserStr) {
          const user = JSON.parse(storedUserStr);
          const initial = {
            name: user.name || fallbackInitial.name,
            email: user.email || fallbackInitial.email,
            phone:
              user.phone ||
              user.phone_number ||
              user.no_hp ||
              fallbackInitial.phone,
            description: fallbackInitial.description,
            altitude: (
              user.altitude ||
              user.mdpl ||
              fallbackInitial.altitude
            ).toString(),
            profileImage: user.profileImage || DEFAULT_PROFILE_IMAGE,
            gardenImage: user.gardenImage || DEFAULT_GARDEN_IMAGE,
          };

          setProfileData(initial);
          setTempProfileData(initial);
          setProfileImage(initial.profileImage);
          setGardenImage(initial.gardenImage);

          await AsyncStorage.setItem("profile", JSON.stringify(initial));
          return;
        }
      } catch (e) {
        console.log("Gagal load user dari storage:", e);
      }

      // 4. Kalau semua gagal, pakai fallback default
      setProfileData(fallbackInitial);
      setTempProfileData(fallbackInitial);
      setProfileImage(fallbackInitial.profileImage);
      setGardenImage(fallbackInitial.gardenImage);

      await AsyncStorage.setItem("profile", JSON.stringify(fallbackInitial));
    };

    loadProfile();
  }, []);
  // =========================================================

  // ====== PICK IMAGE DARI GALERI ======
  const pickImage = async (target: "profile" | "garden") => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin dibutuhkan",
          "Izinkan akses galeri untuk mengubah foto."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (result.canceled) return;

      const uri = result.assets[0].uri;

      if (target === "profile") {
        setProfileImage(uri);
        setTempProfileData((prev) => ({ ...prev, profileImage: uri }));
      } else {
        setGardenImage(uri);
        setTempProfileData((prev) => ({ ...prev, gardenImage: uri }));
      }
    } catch (e) {
      console.log("Error pick image:", e);
      Alert.alert("Error", "Gagal memilih gambar.");
    }
  };
  // ====================================

  // SIMPAN: update state + simpan ke AsyncStorage + coba sync ke API
  const handleSave = async () => {
    try {
      const newProfile = {
        ...tempProfileData,
        profileImage,
        gardenImage,
      };

      setProfileData(newProfile);
      setIsEditing(false);

      // simpan profile khusus di device (termasuk deskripsi, mdpl, foto)
      await AsyncStorage.setItem("profile", JSON.stringify(newProfile));

      // update juga objek user (kalau ada)
      try {
        const storedUserStr = await AsyncStorage.getItem("user");
        if (storedUserStr) {
          const user = JSON.parse(storedUserStr);
          const updatedUser = {
            ...user,
            name: newProfile.name,
            email: newProfile.email,
            phone: newProfile.phone,
            altitude: newProfile.altitude,
            profileImage: newProfile.profileImage,
            gardenImage: newProfile.gardenImage,
          };
          await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
        }
      } catch (e) {
        console.log("Gagal update user di storage:", e);
      }

      // ====== Coba kirim ke API (hanya name & phone_number) ======
      try {
        const token = await getAuthToken();
        if (token) {
          console.log(
            "[Profile] Mengirim update profile ke API (hanya name & phone_number):",
            { name: newProfile.name, phone_number: newProfile.phone }
          );

          const res = await fetch(`${API_BASE_URL}${PROFILE_ENDPOINT}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: newProfile.name,
              phone_number: newProfile.phone,
            }),
          });

          let json: any = null;
          try {
            json = await res.json();
          } catch {
            // kalau respon kosong / bukan JSON, skip
          }

          console.log("[Profile] Response update profile:", res.status, json);

          if (!res.ok) {
            Alert.alert(
              "Perhatian",
              `Profil tersimpan di perangkat, tapi gagal sync ke server (status ${res.status}).`
            );
          }
        } else {
          console.log("[Profile] Tidak ada token, skip sync ke API.");
        }
      } catch (e) {
        console.log("[Profile] Error update profile ke API:", e);
      }
      // ==========================================================

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (e) {
      console.log("Gagal simpan profile:", e);
      Alert.alert("Error", "Gagal menyimpan data profil.");
    }
  };

  const handleCancel = () => {
    setTempProfileData({ ...profileData });
    setProfileImage(profileData.profileImage || DEFAULT_PROFILE_IMAGE);
    setGardenImage(profileData.gardenImage || DEFAULT_GARDEN_IMAGE);
    setIsEditing(false);
  };

  const handleAction = (type: "logout" | "delete") => {
    setModalType(type);
    setModalVisible(true);
  };

  // ==== LOGIC LOGOUT & DELETE (pakai AsyncStorage) ====
  const confirmAction = async () => {
    setModalVisible(false);

    try {
      await AsyncStorage.removeItem("authToken");
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("user");
      // NOTE: "profile" sengaja TIDAK dihapus kalau cuma logout?
      // Tapi di sini karena pakai "delete" juga, kita tetap hapus semua.
      if (modalType === "delete") {
        await AsyncStorage.removeItem("profile");
      }
    } catch (e) {
      console.log("Gagal hapus token/profile:", e);
    }

    if (modalType === "logout") {
      console.log("Logout berhasil");
      router.replace("/login");
    } else if (modalType === "delete") {
      console.log("Akun dihapus (frontend)");
      router.replace("/signup");
    }
  };
  // ===================================================

  const handleEditProfilePhoto = () => {
    if (!isEditing) {
      Alert.alert("Edit Profil", "Aktifkan mode Edit Profil terlebih dahulu.");
      return;
    }
    pickImage("profile");
  };

  const handleEditGardenPhoto = () => {
    if (!isEditing) {
      Alert.alert("Edit Profil", "Aktifkan mode Edit Profil terlebih dahulu.");
      return;
    }
    pickImage("garden");
  };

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
          Profile
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Foto Profil */}
        <View
          style={{
            alignItems: "center",
            marginVertical: 20,
            backgroundColor: "#FFF",
            marginHorizontal: 15,
            borderRadius: 15,
            paddingVertical: 25,
            elevation: 2,
          }}
        >
          <TouchableOpacity onPress={handleEditProfilePhoto}>
            <Image
              source={{ uri: profileImage }}
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                borderWidth: 3,
                borderColor: "#7DAB00",
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              marginTop: 15,
              color: "#000",
            }}
          >
            {isEditing ? (
              <TextInput
                value={tempProfileData.name}
                onChangeText={(text) =>
                  setTempProfileData({ ...tempProfileData, name: text })
                }
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#000",
                  textAlign: "center",
                  borderBottomWidth: 1,
                  borderBottomColor: "#7DAB00",
                  minWidth: 200,
                }}
              />
            ) : (
              profileData.name
            )}
          </Text>
        </View>

        {/* Foto Kebun Container */}
        <View
          style={{
            marginHorizontal: 15,
            marginBottom: 15,
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: "#FFF",
            elevation: 2,
            position: "relative",
            height: 180,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Image
            source={{ uri: gardenImage }}
            style={{
              width: "100%",
              height: "100%",
              position: "absolute",
              borderRadius: 12,
            }}
          />
          {isEditing && (
            <TouchableOpacity
              onPress={handleEditGardenPhoto}
              style={{
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(255,255,255,0.7)",
                padding: 20,
                borderRadius: 12,
              }}
            >
              <Image
                source={{
                  uri: "https://img.icons8.com/?size=100&id=85001&format=png&color=000000",
                }}
                style={{ width: 50, height: 50, marginBottom: 10 }}
              />
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "#000" }}
              >
                Upload Foto
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Form Data */}
        <View style={{ paddingHorizontal: 15 }}>
          {/* Deskripsi Kebun */}
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
              elevation: 2,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 8,
                color: "#333",
              }}
            >
              Deskripsi Kebun
            </Text>
            {isEditing ? (
              <TextInput
                value={tempProfileData.description}
                onChangeText={(text) =>
                  setTempProfileData({
                    ...tempProfileData,
                    description: text,
                  })
                }
                multiline
                numberOfLines={3}
                style={{
                  color: "#000",
                  fontSize: 14,
                  backgroundColor: "#FFF",
                  borderColor: "#7DAB00",
                  borderRadius: 5,
                  borderWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  textAlignVertical: "top",
                }}
              />
            ) : (
              <Text style={{ fontSize: 14, color: "#666", lineHeight: 20 }}>
                {profileData.description}
              </Text>
            )}
          </View>

          {/* Tinggi Wilayah */}
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
              elevation: 2,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 8,
                color: "#333",
              }}
            >
              Tinggi Wilayah (mdpl)
            </Text>
            {isEditing ? (
              <TextInput
                value={tempProfileData.altitude}
                onChangeText={(text) =>
                  setTempProfileData({ ...tempProfileData, altitude: text })
                }
                keyboardType="numeric"
                style={{
                  color: "#000",
                  fontSize: 14,
                  backgroundColor: "#FFF",
                  borderColor: "#7DAB00",
                  borderRadius: 5,
                  borderWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                }}
              />
            ) : (
              <Text style={{ fontSize: 14, color: "#666" }}>
                {profileData.altitude} meter di atas permukaan laut
              </Text>
            )}
          </View>

          {/* Email */}
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
              elevation: 2,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 8,
                color: "#333",
              }}
            >
              Email
            </Text>
            {isEditing ? (
              <TextInput
                value={tempProfileData.email}
                onChangeText={(text) =>
                  setTempProfileData({ ...tempProfileData, email: text })
                }
                keyboardType="email-address"
                style={{
                  color: "#000",
                  fontSize: 14,
                  backgroundColor: "#FFF",
                  borderColor: "#7DAB00",
                  borderRadius: 5,
                  borderWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                }}
              />
            ) : (
              <Text style={{ fontSize: 14, color: "#666" }}>
                {profileData.email}
              </Text>
            )}
          </View>

          {/* No Telepon */}
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
              elevation: 2,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 8,
                color: "#333",
              }}
            >
              No Telepon
            </Text>
            {isEditing ? (
              <TextInput
                value={tempProfileData.phone}
                onChangeText={(text) =>
                  setTempProfileData({ ...tempProfileData, phone: text })
                }
                keyboardType="phone-pad"
                style={{
                  color: "#000",
                  fontSize: 14,
                  backgroundColor: "#FFF",
                  borderColor: "#7DAB00",
                  borderRadius: 5,
                  borderWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                }}
              />
            ) : (
              <Text style={{ fontSize: 14, color: "#666" }}>
                {profileData.phone}
              </Text>
            )}
          </View>

          {/* Tombol Edit, Logout, Delete */}
          {isEditing ? (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 30,
              }}
            >
              <TouchableOpacity
                onPress={handleCancel}
                style={{
                  flex: 1,
                  alignItems: "center",
                  backgroundColor: "#DDD",
                  borderRadius: 10,
                  paddingVertical: 15,
                  marginRight: 10,
                  elevation: 4,
                }}
              >
                <Text
                  style={{ color: "#000", fontSize: 16, fontWeight: "bold" }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={{
                  flex: 1,
                  alignItems: "center",
                  backgroundColor: "#7DAB00",
                  borderRadius: 10,
                  paddingVertical: 15,
                  marginLeft: 10,
                  elevation: 4,
                }}
              >
                <Text
                  style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}
                >
                  Simpan
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity
                onPress={() => setIsEditing(true)}
                style={{
                  alignItems: "center",
                  backgroundColor: "#7DAB00",
                  borderRadius: 10,
                  paddingVertical: 15,
                  marginBottom: 10,
                  elevation: 4,
                }}
              >
                <Text
                  style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}
                >
                  Edit Profil
                </Text>
              </TouchableOpacity>

              {/* Logout */}
              <TouchableOpacity
                onPress={() => handleAction("logout")}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFF",
                  borderRadius: 10,
                  paddingVertical: 12,
                  paddingHorizontal: 15,
                  marginBottom: 10,
                  elevation: 2,
                }}
              >
                <Image
                  source={{
                    uri: "https://img.icons8.com/?size=100&id=BdksXmxLaK8r&format=png&color=000000",
                  }}
                  style={{ width: 25, height: 25, marginRight: 10 }}
                />
                <Text style={{ fontSize: 16, color: "#000" }}>Logout</Text>
              </TouchableOpacity>

              {/* Delete Account */}
              <TouchableOpacity
                onPress={() => handleAction("delete")}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFF",
                  borderRadius: 10,
                  paddingVertical: 12,
                  paddingHorizontal: 15,
                  marginBottom: 30,
                  elevation: 2,
                }}
              >
                <Image
                  source={{
                    uri: "https://img.icons8.com/?size=100&id=63688&format=png&color=000000",
                  }}
                  style={{ width: 25, height: 25, marginRight: 10 }}
                />
                <Text style={{ fontSize: 16, color: "#000" }}>
                  Delete Account
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      {/* Navbar Bawah */}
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
          style={{ alignItems: "center" }}
          onPress={() => router.push("/home")}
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
          onPress={() => router.push("/management")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=99800&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Manage
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => router.push("/history")}
        >
          <Image
            source={{
              uri: "https://img.icons8.com/?size=100&id=70294&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            History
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
              uri: "https://img.icons8.com/?size=100&id=85147&format=png&color=7DAB00",
            }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* Popup Sukses */}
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
            Data berhasil disimpan
          </Text>
        </View>
      )}

      {/* Modal Konfirmasi Logout/Delete */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "#FFF",
              borderRadius: 12,
              padding: 25,
              alignItems: "center",
              width: 280,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                color: "#333",
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Apakah Anda yakin ingin{" "}
              {modalType === "logout" ? "logout" : "menghapus akun"}?
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{
                  flex: 1,
                  backgroundColor: "#DDD",
                  borderRadius: 10,
                  paddingVertical: 12,
                  marginRight: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#000", fontWeight: "bold" }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmAction}
                style={{
                  flex: 1,
                  backgroundColor: "#7DAB00",
                  borderRadius: 10,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#FFF", fontWeight: "bold" }}>
                  {modalType === "logout" ? "Logout" : "Delete"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function ProfileScreen() {
  return (
    <SafeAreaProvider>
      <ProfileContent />
    </SafeAreaProvider>
  );
}
