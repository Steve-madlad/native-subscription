import { styled } from "nativewind";
import { Text } from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);
export default function Subscriptions() {
  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <Text>subscriptions</Text>
    </SafeAreaView>
  );
}
