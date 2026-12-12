import {
  cn,
  formatCurrency,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import SubscriptionIcon from "@/components/subscription-icon";
import { Pressable, Text, View, useColorScheme } from "react-native";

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
  const isDark = useColorScheme() === "dark";
  const cardBackground = color
    ? isDark
      ? darkenHexColor(color)
      : color
    : undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${name} subscription details`}
      className={cn("bg-card", "sub-card")}
      onPress={onPress}
      style={cardBackground ? { backgroundColor: cardBackground } : undefined}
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

function darkenHexColor(color: string): string {
  const match = /^#([\da-f]{6})$/i.exec(color);
  if (!match) return "#273449";

  const value = match[1];
  const channels = [0, 2, 4].map((offset) =>
    Math.round(Number.parseInt(value.slice(offset, offset + 2), 16) * 0.3),
  );

  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
