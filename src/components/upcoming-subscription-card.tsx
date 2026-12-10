import { formatCurrency } from "@/lib/utils";
import SubscriptionIcon from "@/components/subscription-icon";
import { Text, View } from "react-native";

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
        <SubscriptionIcon icon={icon} size={56} variant="upcoming" />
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
