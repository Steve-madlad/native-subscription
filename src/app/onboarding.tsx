import { colors } from "@/constants/theme";
import { setPreference } from "@/lib/app-preferences";
import { router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

async function continueTo(path: "/(auth)/sign-up" | "/(auth)/sign-in") {
  try {
    await setPreference("has-seen-welcome", "true");
  } catch (error) {
    console.error("[Navigation] Unable to save welcome preference:", error);
  }
  router.replace(path);
}

export default function OnboardingScreen() {
  const [navigationError, setNavigationError] = useState<string | null>(null);

  async function continueWithErrorReporting(path: "/(auth)/sign-up" | "/(auth)/sign-in") {
    try {
      await continueTo(path);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[Navigation] Unable to open ${path}:`, error);
      setNavigationError(message);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-accent">
      <View className="flex-1 justify-between px-6 pb-6 pt-4">
        <View className="flex-row items-center">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#fff9e3] p-1">
            <Image
              source={require("../../assets/images/logo2.png")}
              resizeMode="contain"
              className="h-full w-full rounded-lg"
            />
          </View>
          <Text className="ml-3 text-lg font-sans-extrabold text-primary">
            Recurrly
          </Text>
        </View>

        <View className="my-5 h-[42%] w-full items-center justify-center">
          <View className="items-center rounded-[36px] bg-[#fff9e3] p-3 shadow-lg">
            <Image
              source={require("../../assets/images/logo2.png")}
              resizeMode="contain"
              className="h-44 w-44 rounded-[28px]"
              accessibilityLabel="Recurrly app logo"
            />
          </View>
          <Text className="mt-5 text-base font-sans-semibold text-[#081126]">
            Subscriptions, in sync.
          </Text>
        </View>

        <View>
          <Text className="text-sm font-sans-bold uppercase tracking-[2px] text-primary/70">
            Your subscriptions, in sync
          </Text>
          <Text className="mt-3 text-4xl font-sans-extrabold leading-[44px] text-primary">
            Spend with{"\n"}more clarity.
          </Text>
          <Text className="mt-4 text-base leading-6 text-primary/80">
            Keep every plan in one place, understand your recurring costs, and
            stay ahead of renewals.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => void continueWithErrorReporting("/(auth)/sign-up")}
            className="mt-7 min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-[#081126] px-5"
          >
            <Text className="text-base font-sans-bold text-[#fff9e3]">
              Get started
            </Text>
            <ArrowRight size={19} color={colors.background} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void continueWithErrorReporting("/(auth)/sign-in")}
            className="mt-4 items-center py-2"
          >
            <Text className="text-sm font-sans-semibold text-primary">
              I already have an account
            </Text>
          </Pressable>
          {navigationError ? (
            <Text selectable className="mt-3 text-center text-sm text-destructive">
              Could not open the account page: {navigationError}
            </Text>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
