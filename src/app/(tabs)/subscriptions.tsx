import SubscriptionCard from "@/components/subscription-card";
import { HOME_SUBSCRIPTIONS } from "@/constants/data";
import { Search, X } from "lucide-react-native";
import { styled } from "nativewind";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
  useColorScheme,
} from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);

export default function Subscriptions() {
  const [query, setQuery] = useState("");
  const colorScheme = useColorScheme();
  const foreground = colorScheme === "dark" ? "#f9fafb" : "#081126";
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);

  const filteredSubscriptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return HOME_SUBSCRIPTIONS;

    return HOME_SUBSCRIPTIONS.filter((subscription) =>
      [
        subscription.name,
        subscription.category,
        subscription.plan,
        subscription.billing,
        subscription.status,
      ].some((value) => value?.toLowerCase().includes(normalizedQuery)),
    );
  }, [query]);

  return (
    <SafeAreaView className="flex-1 bg-background px-5 pt-5">
      <View className="mb-5 flex-row items-end justify-between">
        <Text className="text-2xl font-sans-bold text-primary">
          Subscriptions
        </Text>
        <Text className="text-sm font-sans-medium text-muted-foreground">
          {filteredSubscriptions.length}{" "}
          {filteredSubscriptions.length === 1 ? "subscription" : "subscriptions"}
        </Text>
      </View>

      <View className="mb-5 flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4">
        <Search size={20} color={foreground} />
        <TextInput
          accessibilityLabel="Search subscriptions"
          className="min-h-13 flex-1 font-sans text-base text-primary"
          placeholder="Search by name, category, or status"
          placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
          returnKeyType="search"
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
            onPress={() => setQuery("")}
          >
            <X size={20} color={foreground} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={filteredSubscriptions}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, flexGrow: 1 }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-center text-base font-sans-medium text-muted-foreground">
              {query.trim()
                ? "No subscriptions match your search."
                : "No subscriptions yet."}
            </Text>
          </View>
        }
        renderItem={({ item }: ListRenderItemInfo<Subscription>) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() =>
              setExpandedSubscriptionId(
                expandedSubscriptionId === item.id ? null : item.id,
              )
            }
          />
        )}
      />
    </SafeAreaView>
  );
}
