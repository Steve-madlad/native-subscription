import { Text, TouchableOpacity, View } from "react-native";

export default function listHeading({ children }: { children: string }) {
  return (
    <View className="list-head">
      <Text className="list-title">{children}</Text>

      <TouchableOpacity className="list-action">
        <Text className="list-action-text">View all</Text>
      </TouchableOpacity>
    </View>
  );
}
