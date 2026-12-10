import { useMemo } from "react";
import { ScrollView, Text, View, useColorScheme } from "react-native";
import { styled } from "nativewind";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";
import { PieChart } from "react-native-gifted-charts";
import { CalendarDays, CircleDollarSign, Repeat2 } from "lucide-react-native";
import { HOME_SUBSCRIPTIONS } from "@/constants/data";
import { colors } from "@/constants/theme";
import SubscriptionIcon from "@/components/subscription-icon";

const SafeAreaView = styled(SafeArea);

const CATEGORY_COLORS: Record<string, string> = {
  Design: "#f5c542",
  "Developer Tools": "#8794c7",
  "AI Tools": "#b8d4e3",
  Entertainment: "#ea7a53",
  "Cloud Storage": "#6b9fe8",
  Productivity: "#8fc5a8",
  Other: "#b9a3d4",
};

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);

const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export default function Insights() {
  const active = useMemo(
    () => HOME_SUBSCRIPTIONS.filter((subscription) => subscription.status === "active"),
    [],
  );
  const colorScheme = useColorScheme();
  const foreground = colorScheme === "dark" ? "#f9fafb" : colors.primary;
  const cardColor = colorScheme === "dark" ? "#1f2937" : colors.card;
  const currency = active[0]?.currency ?? "USD";
  const monthlyTotal = active.reduce(
    (sum, subscription) => sum + subscription.price / (subscription.billing === "Yearly" ? 12 : 1),
    0,
  );
  const categoryTotals = active.reduce<Record<string, number>>((totals, subscription) => {
    const monthlyPrice = subscription.price / (subscription.billing === "Yearly" ? 12 : 1);
    const category = subscription.category ?? "Other";
    totals[category] = (totals[category] ?? 0) + monthlyPrice;
    return totals;
  }, {});
  const categoryData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] ?? CATEGORY_COLORS.Other }))
    .sort((a, b) => b.value - a.value);
  const byCost = [...active]
    .map((subscription) => ({
      name: subscription.name,
      monthlyPrice: subscription.price / (subscription.billing === "Yearly" ? 12 : 1),
      color: subscription.color,
    }))
    .sort((a, b) => b.monthlyPrice - a.monthlyPrice);
  const history = [...HOME_SUBSCRIPTIONS]
    .filter((subscription) => subscription.startDate && !Number.isNaN(new Date(subscription.startDate).getTime()))
    .sort((a, b) => new Date(b.startDate ?? 0).getTime() - new Date(a.startDate ?? 0).getTime());

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <Text className="text-3xl font-bold text-foreground">Insights</Text>
        <Text className="mt-1 text-sm text-muted-foreground">A clear view of your recurring subscriptions.</Text>

        <View className="mt-6 flex-row gap-3">
          <View className="min-h-[124px] flex-1 justify-between rounded-2xl border border-border bg-card p-4">
            <View className="flex-row items-center gap-2">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                <CircleDollarSign size={19} color={foreground} />
              </View>
              <Text className="flex-1 text-sm font-medium text-muted-foreground">Monthly spend</Text>
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit className="mt-3 text-xl font-bold text-foreground">{money(monthlyTotal, currency)}</Text>
          </View>
          <View className="min-h-[124px] flex-1 justify-between rounded-2xl border border-border bg-card p-4">
            <View className="flex-row items-center gap-2">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-muted">
                <Repeat2 size={19} color={foreground} />
              </View>
              <Text className="flex-1 text-sm font-medium text-muted-foreground">Active plans</Text>
            </View>
            <Text className="mt-3 text-xl font-bold text-foreground">{active.length}</Text>
          </View>
        </View>

        <View className="mt-6 rounded-2xl border border-border bg-card p-5">
          <Text className="text-base font-bold text-foreground">Spend by category</Text>
          <Text className="mt-1 text-xs text-muted-foreground">Monthly equivalent · active plans only</Text>
          {categoryData.length ? (
            <View className="mt-4 flex-row items-center">
              <PieChart
                data={categoryData.map(({ value, color }) => ({ value, color }))}
                donut
                radius={76}
                innerRadius={54}
                innerCircleColor={cardColor}
                showText={false}
                focusOnPress
                centerLabelComponent={() => (
                  <View className="items-center">
                    <Text className="text-xs text-muted-foreground">per month</Text>
                    <Text numberOfLines={1} adjustsFontSizeToFit className="text-sm font-bold text-foreground">{money(monthlyTotal, currency)}</Text>
                  </View>
                )}
              />
              <View className="ml-3 flex-1 gap-3">
                {categoryData.map((item) => (
                  <View key={item.name} className="flex-row items-center">
                    <View className="mr-2 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <Text className="flex-1 text-sm text-foreground" numberOfLines={1}>{item.name}</Text>
                    <Text className="ml-1 text-sm font-semibold text-foreground">{money(item.value, currency)}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <Text className="mt-5 text-sm text-muted-foreground">Add an active subscription to see your breakdown.</Text>
          )}
        </View>

        <View className="mt-6 rounded-2xl border border-border bg-card p-5">
          <Text className="text-base font-bold text-foreground">Monthly cost by subscription</Text>
          <Text className="mt-1 text-xs text-muted-foreground">Yearly plans are divided into 12 monthly installments.</Text>
          {byCost.length ? (
            <View className="mt-5 gap-5">
              {byCost.map((item) => (
                <View key={item.name}>
                  <View className="mb-2 flex-row items-center justify-between gap-3">
                    <Text className="flex-1 text-sm font-medium text-foreground" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-sm font-semibold text-foreground">{money(item.monthlyPrice, currency)}<Text className="font-normal text-muted-foreground"> / mo</Text></Text>
                  </View>
                  <View className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <View className="h-full rounded-full" style={{ width: `${Math.max(4, (item.monthlyPrice / (byCost[0]?.monthlyPrice || 1)) * 100)}%`, backgroundColor: item.color ?? colors.accent }} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text className="mt-5 text-sm text-muted-foreground">No active subscriptions to chart.</Text>
          )}
        </View>

        <View className="mt-6 rounded-2xl border border-border bg-card p-5">
          <View className="flex-row items-center">
            <CalendarDays size={19} color={foreground} />
            <Text className="ml-2 text-base font-bold text-foreground">Subscription history</Text>
          </View>
          <Text className="mt-1 text-xs text-muted-foreground">Based on the start dates saved for each plan.</Text>
          <View className="mt-3">
            {history.map((subscription, index) => (
              <View key={subscription.id} className={`flex-row items-center py-3.5 ${index < history.length - 1 ? "border-b border-border" : ""}`}>
                <View className="mr-3">
                  <SubscriptionIcon icon={subscription.icon} size={44} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground" numberOfLines={1}>{subscription.name}</Text>
                  <Text className="mt-1 text-sm text-muted-foreground">{subscription.category} · {subscription.status}</Text>
                </View>
                <Text className="ml-2 text-sm text-muted-foreground">{dateLabel(subscription.startDate ?? "")}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
