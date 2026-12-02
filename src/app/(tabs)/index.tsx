import { Link } from "expo-router";
import { Text } from "react-native";
import { styled } from "nativewind";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);

export default function index() {
  return (
    <SafeAreaView className="p-5 flex-1 bg-background">
      <Text className="text-xl font-bold text-success">
        <Link
          href="/(auth)/sign-in/sign-in"
          className="mt-4 rounded bg-primary text-white p-4"
        ></Link>
        <Link
          href="/(auth)/sign-in/sign-in"
          className="mt-4 rounded bg-primary text-white p-4"
        ></Link>
        <Link
          href="/(auth)/sign-in/sign-in"
          className="mt-4 rounded bg-primary text-white p-4"
        ></Link>
        <Link
          href="/(auth)/sign-in/sign-in"
          className="mt-4 rounded bg-primary text-white p-4"
        ></Link>
      </Text>
    </SafeAreaView>
  );
}
