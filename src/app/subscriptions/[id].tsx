import SubscriptionIcon from "@/components/subscription-icon";
import { HOME_SUBSCRIPTIONS } from "@/constants/data";
import { icons } from "@/constants/icons";
import {
  formatCurrency,
  formatStatusLabel,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function SubscriptionDetails() {
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const foreground = colorScheme === "dark" ? "#f9fafb" : "#081126";
  const subscription = useMemo(
    () => HOME_SUBSCRIPTIONS.find((item) => item.id === getParam(params.id)),
    [params.id],
  );

  const name = getParam(params.name) ?? subscription?.name ?? "Subscription";
  const price = Number(getParam(params.price) ?? subscription?.price ?? 0);
  const currency = getParam(params.currency) ?? subscription?.currency ?? "USD";
  const billing = getParam(params.billing) ?? subscription?.billing ?? "Monthly";
  const category = getParam(params.category) ?? subscription?.category;
  const plan = getParam(params.plan) ?? subscription?.plan;
  const paymentMethod =
    getParam(params.paymentMethod) ?? subscription?.paymentMethod;
  const startDate = getParam(params.startDate) ?? subscription?.startDate;
  const renewalDate =
    getParam(params.renewalDate) ?? subscription?.renewalDate;
  const initialStatus =
    getParam(params.status) ?? subscription?.status ?? "active";
  const [status, setStatus] = useState(initialStatus);
  const icon = subscription?.icon ?? icons.wallet;
  const isCancelled = status.toLowerCase() === "cancelled";

  const cancelSubscription = () => {
    Alert.alert(
      "Cancel subscription?",
      `This will mark ${name} as cancelled in this app session.`,
      [
        { text: "Keep Subscription", style: "cancel" },
        {
          text: "Cancel Subscription",
          style: "destructive",
          onPress: () => setStatus("cancelled"),
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center px-5 pb-4 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          className="size-10 items-center justify-center rounded-full bg-card"
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color={foreground} />
        </Pressable>
        <Text className="flex-1 text-center text-lg font-sans-bold text-primary">
          Subscription Details
        </Text>
        <View className="size-10" />
      </View>

      <View className="flex-1 items-center px-5 pt-8">
        <SubscriptionIcon icon={icon} size={96} />
        <Text className="mt-5 text-2xl font-sans-bold text-primary">{name}</Text>
        <Text className="mt-1 text-base font-sans-medium text-muted-foreground">
          {formatCurrency(price, currency)} / {billing.toLowerCase()}
        </Text>
        <View
          className={`mt-3 rounded-full px-3 py-1 ${
            isCancelled ? "bg-destructive/10" : "bg-success/10"
          }`}
        >
          <Text
            className={`text-sm font-sans-semibold ${
              isCancelled ? "text-destructive" : "text-success"
            }`}
          >
            {isCancelled ? "Cancelled" : formatStatusLabel(status)}
          </Text>
        </View>

        <View className="mt-10 w-full rounded-3xl border border-border bg-card p-5">
          <DetailRow label="Next Payment" value={formatSubscriptionDateTime(renewalDate)} />
          <DetailRow label="Billing Cycle" value={billing} />
          <DetailRow label="Payment Method" value={paymentMethod ?? "Not provided"} />
          {category && <DetailRow label="Category" value={category} />}
          {plan && <DetailRow label="Plan" value={plan} />}
          <DetailRow label="Started" value={formatSubscriptionDateTime(startDate)} />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isCancelled }}
          disabled={isCancelled}
          className={`mt-8 w-full items-center rounded-full border py-4 ${
            isCancelled
              ? "border-border bg-muted"
              : "border-destructive bg-destructive/5"
          }`}
          onPress={cancelSubscription}
        >
          <Text
            className={`font-sans-bold ${
              isCancelled ? "text-muted-foreground" : "text-destructive"
            }`}
          >
            {isCancelled ? "Subscription Cancelled" : "Cancel Subscription"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-4 border-b border-border py-4 first:pt-0 last:border-b-0 last:pb-0">
      <Text className="text-sm font-sans-medium text-muted-foreground">
        {label}
      </Text>
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        className="max-w-[60%] text-right text-sm font-sans-bold text-primary"
      >
        {value}
      </Text>
    </View>
  );
}
