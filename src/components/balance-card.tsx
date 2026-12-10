import { formatCurrency, formatSubscriptionDateTime } from "@/lib/utils";
import { CreditCard } from "lucide-react-native";
import { Text, View } from "react-native";

interface BalanceCardProps {
  amount: number;
  nextRenewalDate: string;
}

export default function BalanceCard({
  amount,
  nextRenewalDate,
}: BalanceCardProps) {
  return (
    <View
      accessibilityLabel={
        "Subscription total " +
        formatCurrency(amount) +
        ". Next renewal " +
        formatSubscriptionDateTime(nextRenewalDate) +
        "."
      }
      className="balance-card"
    >
      <View className="balance-card-decoration" />
      <View className="balance-card-decoration-small" />

      <View className="balance-card-top">
        <View>
          <Text className="balance-card-brand">RECURRLY</Text>
          <Text className="balance-card-caption">SUBSCRIPTION OVERVIEW</Text>
        </View>
        <CreditCard color="#fff9e3" size={25} strokeWidth={1.7} />
      </View>

      <View className="balance-card-chip-row">
        <View className="balance-card-chip">
          <View className="balance-card-chip-line" />
          <View className="balance-card-chip-line balance-card-chip-line-short" />
          <View className="balance-card-chip-line" />
        </View>
        <Text className="balance-card-period">RECURRING COSTS</Text>
      </View>

      <Text className="balance-card-balance-label">TOTAL SUBSCRIPTIONS</Text>
      <Text className="balance-card-balance">{formatCurrency(amount)}</Text>

      <View className="balance-card-footer">
        <Text className="balance-card-footer-label">NEXT RENEWAL</Text>
        <Text className="balance-card-footer-date">
          {formatSubscriptionDateTime(nextRenewalDate)}
        </Text>
      </View>
    </View>
  );
}
