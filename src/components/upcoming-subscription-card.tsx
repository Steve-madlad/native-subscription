import { formatCurrency } from "@/lib/utils";
import { Image, Text, View } from "react-native";

export default function UpcomingSubscriptionCard({
  name,
  price,
  daysLeft,
  icon,
  currency,
}: UpcomingSubscriptionCardProps) {
  console.log({price, currency, icon})
  return (
    <View className="upcoming-card">
      <View className="upcoming-row">
        <Image className="upcoming-icon" source={icon}></Image>
        <View>
          <Text className="upcoming-price">
            {formatCurrency(price, currency)}
          </Text>
          <Text className="upcoming-meta" numberOfLines={1}>
            {daysLeft > 1 ? `${daysLeft} days Left` : "Last day"}
          </Text>
        </View>
      </View>
      <Text>{name}</Text> 
    </View>
  );
}
