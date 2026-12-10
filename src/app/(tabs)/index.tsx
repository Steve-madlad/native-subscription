import SubscriptionCard from "@/components/subscription-card";
import UpcomingSubscriptionCard from "@/components/upcoming-subscription-card";
import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import BalanceCard from "@/components/balance-card";
import {
  HOME_BALANCE,
  HOME_SUBSCRIPTIONS,
  UPCOMING_SUBSCRIPTIONS,
} from "@/constants/data";
import { TabBarVisibilityContext } from "@/contexts/tab-bar-visibility";
import { useUser } from "@clerk/expo";
import { usePostHog } from "posthog-react-native";
import ListHeading from "@components/list-heading";
import { styled } from "nativewind";
import { useContext, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  useColorScheme,
  type ListRenderItemInfo,
} from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";
import { Plus } from "lucide-react-native";
import { getDiceBearAvatarUrl } from "@/lib/avatar";
import { router } from "expo-router";

const SafeAreaView = styled(SafeArea);

export default function Home() {
  const posthog = usePostHog();
  const setTabBarVisible = useContext(TabBarVisibilityContext);
  const [subscriptions, setSubscriptions] =
    useState<Subscription[]>(HOME_SUBSCRIPTIONS);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);

  const openCreateDrawer = () => {
    setTabBarVisible(false);
    setCreateModalVisible(true);
  };

  const closeCreateDrawer = () => {
    setCreateModalVisible(false);
    setTabBarVisible(true);
  };

  useEffect(
    () => () => setTabBarVisible(true),
    [setTabBarVisible],
  );

  return (
    <SafeAreaView className="p-5 flex-1 bg-background font-sans-extrabold">
      <FlatList
        data={subscriptions}
        extraData={expandedSubscriptionId}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className="h-4" />}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <HomeContent onCreateSubscription={openCreateDrawer} />
        )}
        ListEmptyComponent={
          <Text className="home-empty-state">No subscriptions yet.</Text>
        }
        contentContainerClassName="pb-25"
        renderItem={({ item }: ListRenderItemInfo<Subscription>) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() => {
              const isExpanded = expandedSubscriptionId === item.id;
              if (!isExpanded) {
                posthog?.capture("subscription_card_expanded", {
                  subscription_category: item.category,
                  billing_frequency: item.billing,
                  subscription_status: item.status,
                });
              }
              setExpandedSubscriptionId(isExpanded ? null : item.id);
            }}
          />
        )}
      />
      <CreateSubscriptionModal
        visible={createModalVisible}
        onClose={closeCreateDrawer}
        onCreate={(subscription) =>
          setSubscriptions((current) => [subscription, ...current])
        }
      />
    </SafeAreaView>
  );
}

function HomeContent({
  onCreateSubscription,
}: {
  onCreateSubscription: () => void;
}) {
  const { user } = useUser();
  const colorScheme = useColorScheme();

  return (
    <View>
      <View className="home-header">
        <View className="home-user">
          <Image
            className="home-avatar bg-accent"
            source={{ uri: getDiceBearAvatarUrl(String(user?.unsafeMetadata?.dicebearSeed ?? user?.id ?? user?.username ?? "recurrly-user")) }}
          ></Image>
          <Text className="home-user-name">{user?.firstName ?? user?.username ?? "Account"}</Text>
        </View>

        <View className="flex-row items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create subscription"
            hitSlop={8}
            onPress={onCreateSubscription}
            className="border border-slate-400 rounded-full p-2"
          >
            <Plus size={25} color={colorScheme === "dark" ? "#f9fafb" : "#081126"} />
          </Pressable>
        </View>
      </View>

      <BalanceCard
        amount={HOME_BALANCE.amount}
        nextRenewalDate={HOME_BALANCE.nextRenewalDate}
      />

      <View>
        <ListHeading>Upcoming </ListHeading>
        <FlatList
          data={UPCOMING_SUBSCRIPTIONS}
          renderItem={({ item }: ListRenderItemInfo<UpcomingSubscription>) => (
            <UpcomingSubscriptionCard {...item} />
          )}
          keyExtractor={(item) => item.id}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          ListEmptyComponent={
            <Text className="home-empty-state=">No upcoming subscriptions</Text>
          }
        />
      </View>

      <ListHeading onPress={() => router.push("/(tabs)/subscriptions")}>All Subscriptions</ListHeading>
    </View>
  );
}

