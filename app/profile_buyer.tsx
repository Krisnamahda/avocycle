import { useRouter } from "expo-router";
import React, { useState } from "react";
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
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

function ProfileContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [profileData, setProfileData] = useState({
    name: "John Manuel",
    email: "john.manuel@gmail.com",
    phone: "+62 812-3456-7890",
  });

  const [tempProfileData, setTempProfileData] = useState({ ...profileData });
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Foto profil
  const [profileImage, setProfileImage] = useState(
    "https://images.unsplash.com/photo-1537511446984-935f663eb1f4?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
  );

  // Modal konfirmasi untuk logout / delete
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(""); // "logout" atau "delete"

  const handleSave = () => {
    setProfileData({ ...tempProfileData });
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleCancel = () => {
    setTempProfileData({ ...profileData });
    setIsEditing(false);
  };

  const handleAction = (type) => {
    setModalType(type);
    setModalVisible(true);
  };

  const confirmAction = () => {
    setModalVisible(false);
    if (modalType === "logout") {
      console.log("Logout berhasil");
      router.push("/login");
    } else if (modalType === "delete") {
      console.log("Akun dihapus");
      router.push("/signup");
    }
  };

  const handleEditProfilePhoto = () => {
    Alert.alert("Edit Foto Profil", "Fitur edit foto profil ditekan");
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

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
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
            style={{ fontSize: 20, fontWeight: "bold", marginTop: 15, color: "#000" }}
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

        {/* Form Data */}
        <View style={{ paddingHorizontal: 15 }}>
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
            <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8, color: "#333" }}>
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
              <Text style={{ fontSize: 14, color: "#666" }}>{profileData.email}</Text>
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
            <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8, color: "#333" }}>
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
              <Text style={{ fontSize: 14, color: "#666" }}>{profileData.phone}</Text>
            )}
          </View>

          {/* Tombol Edit, Logout, Delete */}
          {isEditing ? (
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 30 }}>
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
                <Text style={{ color: "#000", fontSize: 16, fontWeight: "bold" }}>Cancel</Text>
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
                <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>Simpan</Text>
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
                <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>Edit Profil</Text>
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
                <Text style={{ fontSize: 16, color: "#000" }}>Delete Account</Text>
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
        <TouchableOpacity style={{ alignItems: "center" }} onPress={() => router.push("/home_buyer")}>
          <Image
            source={{ uri: "https://img.icons8.com/?size=100&id=86527&format=png&color=7DAB00" }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ alignItems: "center" }} onPress={() => router.push("/keranjang_buyer")}>
          <Image
            source={{ uri: "https://img.icons8.com/?size=100&id=15893&format=png&color=7DAB00" }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>Keranjang</Text>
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
            source={{ uri: "https://img.icons8.com/?size=100&id=85147&format=png&color=7DAB00" }}
            style={{ width: 25, height: 25 }}
          />
          <Text style={{ color: "#7DAB00", fontSize: 10, marginTop: 4 }}>Profile</Text>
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
            source={{ uri: "https://img.icons8.com/?size=100&id=36872&format=png&color=7DAB00" }}
            style={{ width: 50, height: 50, marginBottom: 12 }}
          />
          <Text style={{ fontSize: 13, color: "#555", marginTop: 4, textAlign: "center", fontWeight: "bold" }}>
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
            <Text style={{ fontSize: 16, color: "#333", marginBottom: 20, textAlign: "center" }}>
              Apakah Anda yakin ingin {modalType === "logout" ? "logout" : "menghapus akun"}?
            </Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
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
                <Text style={{ color: "#000", fontWeight: "bold" }}>Cancel</Text>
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