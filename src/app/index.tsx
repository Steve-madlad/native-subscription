import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { getPreference, setPreference } from "@/lib/app-preferences";
import { colors } from "@/constants/theme";

export default function IndexRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded) return;
    let active = true;
    const route = async () => {
      let hasSeenWelcome = false;
      try {
        hasSeenWelcome = (await getPreference("has-seen-welcome")) === "true";
        if (!hasSeenWelcome && isSignedIn) {
          await setPreference("has-seen-welcome", "true");
          hasSeenWelcome = true;
        }
      } catch (error) {
        console.warn("Unable to load welcome preference:", error);
        hasSeenWelcome = true;
      }
      if (!active) return;
      if (isSignedIn) router.replace("/(tabs)");
      else if (hasSeenWelcome) router.replace("/(auth)/sign-in");
      else router.replace("/onboarding");
    };
    void route();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}
