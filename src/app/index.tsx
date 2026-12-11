import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { getPreference, setPreference } from "@/lib/app-preferences";
import { colors } from "@/constants/theme";
import { useState } from "react";

export default function IndexRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const [navigationError, setNavigationError] = useState<string | null>(null);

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
        console.error("[Navigation] Unable to load welcome preference:", error);
        hasSeenWelcome = true;
      }
      if (!active) return;
      try {
        if (isSignedIn) router.replace("/(tabs)");
        else if (hasSeenWelcome) router.replace("/(auth)/sign-in");
        else router.replace("/onboarding");
      } catch (error) {
        console.error("[Navigation] Unable to leave the loading screen:", error);
        setNavigationError(error instanceof Error ? error.message : String(error));
      }
    };
    void route();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background px-6">
      {navigationError ? (
        <Text selectable className="text-center text-destructive">
          Could not open the next screen: {navigationError}
        </Text>
      ) : (
        <ActivityIndicator color={colors.accent} />
      )}
    </View>
  );
}
