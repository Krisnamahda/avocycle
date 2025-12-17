import { useRouter } from "expo-router";
import { useEffect } from "react";
import {
  Image,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

export default () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/login"); 
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider
      style={{
          flex: 1,
          backgroundColor: "#7DAB00",
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
      }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          backgroundColor: "#7DAB00",
        }}
      >
        <View
          style={{
            alignItems: "center",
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
              right: "26%",
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaProvider>
  );
};