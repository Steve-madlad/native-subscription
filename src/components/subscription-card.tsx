import {
  cn,
  formatCurrency,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import SubscriptionIcon from "@/components/subscription-icon";
import { Pressable, Text, View } from "react-native";

export default function SubscriptionCard({
  billing,
  icon,
  name,
  color,
  currency,
  category,
  price,
  plan,
  renewalDate,
  onPress,
}: SubscriptionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${name} subscription details`}
      className={cn("bg-card", "sub-card")}
      onPress={onPress}
      style={color ? { backgroundColor: color } : undefined}
    >
      <View className="sub-head">
        <View className="sub-main">
          <SubscriptionIcon icon={icon} size={64} />
          <View className="sub-copy">
            <Text numberOfLines={1} className="sub-title">
              {name}
            </Text>
            <Text numberOfLines={1} ellipsizeMode="tail" className="sub-meta">
              {category?.trim() ||
                plan?.trim() ||
                (renewalDate ? formatSubscriptionDateTime(renewalDate) : "")}
            </Text>
          </View>
        </View>

        <View className="sub-price-box">
          <Text className="sub-price">{formatCurrency(price, currency)}</Text>
          <Text className="sub-billing">{billing}</Text>
        </View>
      </View>
    </Pressable>
  );
}
