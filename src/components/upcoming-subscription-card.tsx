import { formatCurrency } from "@/lib/utils";
import { Image, Text, View } from "react-native";

export default function UpcomingSubscriptionCard({
  name,
  price,
  daysLeft,
  icon,
  currency,
}: UpcomingSubscriptionCardProps) {
  return (
    <View className="upcoming-card">
      <Text className="upcoming-name mt-0!" numberOfLines={1}>
        {name}
      </Text>

      <View className="upcoming-row mt-2">
        <Image className="upcoming-icon" source={icon}></Image>
        <View>
          <Text className="upcoming-price">
            {formatCurrency(price, currency)}
          </Text>
          <Text className="upcoming-meta text-xs!" numberOfLines={1}>
            {daysLeft > 1 ? `${daysLeft} days Left` : "Last day"}
          </Text>
        </View>
      </View>
    </View>
  );
}
