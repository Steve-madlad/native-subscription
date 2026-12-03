import { useFonts } from "expo-font";
import { SplashScreen, Stack } from "expo-router";

import "@/global.css";
import { useEffect } from "react";
import { Text, View } from "react-native";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "sans-light": require("../../assets/fonts/PlusJakartaSans-Light.ttf"),
    "sans-regular": require("../../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-medium": require("../../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-bold": require("../../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-semibold": require("../../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-extrabold": require("../../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }

    if (fontError) {
      console.error("Failed to load app fonts:", fontError);
    }
  }, [fontsLoaded, fontError]);

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />

      {fontError && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 40,
            left: 12,
            right: 12,
            padding: 12,
            backgroundColor: "#fee",
          }}
        >
          <Text selectable>Font loading failed: {fontError.message}</Text>
        </View>
      )}
    </View>
  );
}
