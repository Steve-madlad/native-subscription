import { colors } from "@/constants/theme";
import { setPreference } from "@/lib/app-preferences";
import { router } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { Image, ImageBackground, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const pattern = require("../../assets/images/splash-pattern.png");

async function continueTo(path: "/(auth)/sign-up" | "/(auth)/sign-in") {
  try {
    await setPreference("has-seen-welcome", "true");
  } catch (error) {
    console.warn("Unable to save welcome preference:", error);
  }
  router.replace(path);
}

export default function OnboardingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-accent">
      <View className="flex-1 justify-between px-6 pb-6 pt-4">
        <View className="flex-row items-center">
          <Image
            source={require("../../assets/images/logo2.png")}
            className="h-12 w-12 rounded-xl"
          />
          <Text className="ml-3 text-lg font-sans-extrabold text-primary">
            Recurrly
          </Text>
        </View>

        <ImageBackground
          source={pattern}
          resizeMode="contain"
          imageStyle={{ opacity: 0.92 }}
          className="my-5 h-[42%] w-full"
          accessibilityLabel="Colorful geometric subscription pattern"
        />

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
            onPress={() => void continueTo("/(auth)/sign-up")}
            className="mt-7 min-h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-[#081126] px-5"
          >
            <Text className="text-base font-sans-bold text-[#fff9e3]">
              Get started
            </Text>
            <ArrowRight size={19} color={colors.background} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void continueTo("/(auth)/sign-in")}
            className="mt-4 items-center py-2"
          >
            <Text className="text-sm font-sans-semibold text-primary">
              I already have an account
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
