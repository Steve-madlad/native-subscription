import { Text, TouchableOpacity, View } from "react-native";

export default function listHeading({
  children,
  onPress,
}: {
  children: string;
  onPress?: () => void;
}) {
  return (
    <View className="list-head">
      <Text className="list-title">{children}</Text>

      <TouchableOpacity className="list-action" onPress={onPress} disabled={!onPress}>
        <Text className="list-action-text">View all</Text>
      </TouchableOpacity>
    </View>
  );
}
