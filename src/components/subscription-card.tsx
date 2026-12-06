import {
  cn,
  formatCurrency,
  formatStatusLabel,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import { Image, Pressable, Text, View } from "react-native";

export default function SubscriptionCard({
  billing,
  icon,
  name,
  color,
  currency,
  category,
  price,
  plan,
  paymentMethod,
  startDate,
  status,
  renewalDate,
  expanded,
  onPress,
}: SubscriptionCardProps) {
  return (
    <Pressable
      className={cn(expanded ? "sub-card-expanded" : "bg-card", "sub-card")}
      onPress={onPress}
      style={!expanded && color ? { backgroundColor: color } : undefined}
    >
      <View className="sub-head">
        <View className="sub-main">
          <Image className="sub-icon" source={icon}></Image>
          <View className="sub-copy">
            <Text numberOfLines={1} className="sub-title">
              {name}
            </Text>
            <Text numberOfLines={1} ellipsizeMode="tail">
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

      {expanded && (
        <View className="sub-body">
          <View className="sub-details">
            <View className="sub-row ">
              <View className="sub-row-copy">
                <Text className="sub-label">Payment:</Text>
                <Text
                  className="sub-value"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {paymentMethod?.trim()}
                </Text>
              </View>
            </View>
            
            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Category:</Text>
                <Text
                  className="sub-value"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {category?.trim() || plan?.trim()}
                </Text>
              </View>
            </View>

            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Started:</Text>
                <Text
                  className="sub-value"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {startDate ? formatSubscriptionDateTime(startDate) : ""}
                </Text>
              </View>
            </View>
            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Renewal Date:</Text>
                <Text
                  className="sub-value"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {renewalDate ? formatSubscriptionDateTime(renewalDate) : ""}
                </Text>
              </View>
            </View>
            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Status:</Text>
                <Text
                  className="sub-value"
                  ellipsizeMode="tail"
                  numberOfLines={1}
                >
                  {status ? formatStatusLabel(status) : ""}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}
