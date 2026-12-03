import { Link } from "expo-router";
import { styled } from "nativewind";
import { Text } from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);

export default function index() {
  return (
    <SafeAreaView className="p-5 flex-1 bg-background">
      <Text className="text-xl font-bold text-success">Welcome To Expo</Text>
      <Link
        href="/onboarding"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        Go to onboarding
      </Link>
      <Link
        href="/(auth)/sign-in/sign-in"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        sign-Go to in
      </Link>
      <Link
        href="/(auth)/sign-up/sign-up"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        sign-Go to up
      </Link>
      <Link
        href="/(tabs)/insights"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        Go to insights
      </Link>
      <Link
        href="/(tabs)/settings"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        Go to settings
      </Link>
      <Link
        href="/(tabs)/subscriptions"
        className="mt-4 rounded bg-primary text-white p-4"
      >
        Go to subscriptions
      </Link>
    </SafeAreaView>
  );
}
